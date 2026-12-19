"""TestFlight'ta derlemeyi test edicilere açar (CI'da yüklemeden sonra çalışır).

TestFlight'ta test ediciler uygulama başına eklenir: yeni bir uygulamada, hesap sahibi bile
eklenmedikçe derlemeyi TestFlight uygulamasında göremez. Bu betik:
- son derlemenin Apple'da işlenmesini bekler ve durumunu yazar,
- şifreleme (export compliance) sorusu yanıtsızsa "standart dışı şifreleme yok" diye yanıtlar,
- "Ekip" adlı iç test grubunu (tüm derlemelere erişimli) yoksa oluşturur,
- App Store Connect kullanıcılarını bu gruba iç test edici olarak ekler.

Depo herkese açık olduğundan e-posta adresleri günlüğe yazılmaz.

Ortam: ASC_KEY_ID, ASC_ISSUER_ID, KEY_PATH, BUILD_NUM (isteğe bağlı).
Kullanım: python3 scripts/asc_testflight.py com.hako54.pomodoro
"""
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from asc_app import call  # noqa: E402

GROUP_NAME = 'Ekip'


def latest_build(app_id, want):
    builds = call('GET', '/builds', {'filter[app]': app_id, 'sort': '-uploadedDate', 'limit': 10,
                                     'fields[builds]': 'version,processingState,usesNonExemptEncryption,expired'})['data']
    if want:
        builds = [b for b in builds if b['attributes']['version'] == want]
    return builds[0] if builds else None


def main():
    bundle_id = sys.argv[1]
    want = os.environ.get('BUILD_NUM', '')
    app_id = call('GET', '/apps', {'filter[bundleId]': bundle_id})['data'][0]['id']

    # Yüklenen derlemenin görünmesini ve işlenmesini bekle (en çok ~30 dk)
    build = None
    for _ in range(60):
        build = latest_build(app_id, want)
        state = build['attributes']['processingState'] if build else 'YÜKLENİYOR'
        if build and state != 'PROCESSING':
            break
        print(f'Derleme {want or "son"}: {state}, bekleniyor…', flush=True)
        time.sleep(30)
    if not build:
        sys.exit(f'::error::Derleme {want} App Store Connect\'te görünmedi.')
    a = build['attributes']
    print(f'Derleme {a["version"]}: {a["processingState"]}')
    if a['processingState'] != 'VALID':
        sys.exit(f'::error::Derleme {a["version"]} işlenemedi: {a["processingState"]} (Apple e-postasına bakın).')

    if a.get('usesNonExemptEncryption') is None:
        call('PATCH', f'/builds/{build["id"]}', body={'data': {
            'type': 'builds', 'id': build['id'], 'attributes': {'usesNonExemptEncryption': False}}}, fatal=False)
        print('Şifreleme sorusu yanıtlandı: standart dışı şifreleme yok.')

    groups = call('GET', f'/apps/{app_id}/betaGroups', {'limit': 50})['data']
    group = next((g for g in groups if g['attributes'].get('isInternalGroup')), None)
    if group:
        print(f'İç test grubu var: {group["attributes"]["name"]}')
    else:
        group = call('POST', '/betaGroups', body={'data': {
            'type': 'betaGroups',
            'attributes': {'name': GROUP_NAME, 'isInternalGroup': True, 'hasAccessToAllBuilds': True},
            'relationships': {'app': {'data': {'type': 'apps', 'id': app_id}}}}})['data']
        print(f'İç test grubu oluşturuldu: {GROUP_NAME}')
    gid = group['id']

    if not group['attributes'].get('hasAccessToAllBuilds'):
        call('POST', f'/betaGroups/{gid}/relationships/builds',
             body={'data': [{'type': 'builds', 'id': build['id']}]}, fatal=False)
        print('Derleme gruba eklendi.')

    users = call('GET', '/users', {'limit': 100}, fatal=False)
    if users is None:
        print('::warning::Kullanıcı listesi okunamadı (API anahtarı Admin değil). '
              'App Store Connect → Pomodoro → TestFlight → İç Test → kendinizi ekleyin.')
        return
    members = call('GET', f'/betaGroups/{gid}/betaTesters', {'limit': 200, 'fields[betaTesters]': 'email'})['data']
    have = {m['attributes'].get('email', '').lower() for m in members}
    added = 0
    for u in users['data']:
        ua = u['attributes']
        email = (ua.get('email') or ua.get('username') or '').lower()
        if not email or email in have:
            continue
        r = call('POST', '/betaTesters', body={'data': {
            'type': 'betaTesters',
            'attributes': {'email': email, 'firstName': ua.get('firstName') or '', 'lastName': ua.get('lastName') or ''},
            'relationships': {'betaGroups': {'data': [{'type': 'betaGroups', 'id': gid}]}}}}, fatal=False, quiet=True)
        if r is None:  # test edici başka bir uygulamadan zaten var: gruba bağla
            found = call('GET', '/betaTesters', {'filter[email]': email, 'limit': 1}, fatal=False, quiet=True)
            if found and found['data']:
                r = call('POST', f'/betaGroups/{gid}/relationships/betaTesters',
                         body={'data': [{'type': 'betaTesters', 'id': found['data'][0]['id']}]}, fatal=False, quiet=True)
        if r is not None:
            added += 1
    print(f'İç test edici: {len(have)} zaten vardı, {added} eklendi.')


if __name__ == '__main__':
    main()
