"""App Store Connect hazırlık denetimi (CI'da derlemeden önce çalışır).

- Paket kimliği (bundle ID) Apple'da kayıtlı değilse kaydeder.
- Uygulama kaydı App Store Connect'te yoksa ne yapılacağını yazıp hata verir
  (Apple, uygulama kaydının API ile oluşturulmasına izin vermez).
- TestFlight'taki en büyük derleme numarasından büyük bir numara seçip $GITHUB_ENV'e BUILD_NUM olarak yazar.
- Önceki CI makinelerinden kalan geliştirme sertifikalarını iptal eder (özel anahtarları o makinelerle silindi).

Ortam: ASC_KEY_ID, ASC_ISSUER_ID, KEY_PATH, GITHUB_RUN_NUMBER (isteğe bağlı), GITHUB_ENV (isteğe bağlı).
Kullanım: python3 scripts/asc_app.py com.hako54.pomodoro "Pomodoro"
"""
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

import jwt  # PyJWT (cryptography ile)

API = 'https://api.appstoreconnect.apple.com/v1'


def token():
    key = open(os.environ['KEY_PATH']).read()
    now = int(time.time())
    return jwt.encode({'iss': os.environ['ASC_ISSUER_ID'], 'iat': now, 'exp': now + 600, 'aud': 'appstoreconnect-v1'},
                      key, algorithm='ES256', headers={'kid': os.environ['ASC_KEY_ID'], 'typ': 'JWT'})


TOKEN = token()


def call(method, path, params=None, body=None, fatal=True, quiet=False):
    url = API + path + ('?' + urllib.parse.urlencode(params) if params else '')
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method,
                                 headers={'Authorization': 'Bearer ' + TOKEN, 'Content-Type': 'application/json'})
    for attempt in range(1, 4):
        try:
            # Zaman aşımı: Apple yanıt vermezse iş saatlerce asılı kalmasın
            with urllib.request.urlopen(req, timeout=60) as r:
                raw = r.read()
                return json.loads(raw) if raw else {}
        except urllib.error.HTTPError as e:
            if e.code >= 500 and attempt < 3:
                print(f'App Store Connect {e.code}, yeniden deneniyor ({attempt}/3)…', flush=True)
                time.sleep(10 * attempt)
                continue
            detail = '' if quiet else ' ' + e.read().decode()[:500]  # quiet: yanıt e-posta içerebilir
            msg = f'App Store Connect API {method} {path}: {e.code}{detail}'
            if fatal:
                sys.exit('::error::' + msg)
            print('::warning::' + msg)
            return None
        except (urllib.error.URLError, TimeoutError, OSError) as e:
            if attempt < 3:
                print(f'App Store Connect bağlantı hatası ({e}), yeniden deneniyor ({attempt}/3)…', flush=True)
                time.sleep(10 * attempt)
                continue
            msg = f'App Store Connect API {method} {path}: bağlantı hatası: {e}'
            if fatal:
                sys.exit('::error::' + msg)
            print('::warning::' + msg)
            return None


def main():
    bundle_id, name = sys.argv[1], sys.argv[2]

    ids = call('GET', '/bundleIds', {'filter[identifier]': bundle_id})['data']
    if not any(b['attributes']['identifier'] == bundle_id for b in ids):
        call('POST', '/bundleIds', body={'data': {'type': 'bundleIds', 'attributes': {
            'identifier': bundle_id, 'name': name, 'platform': 'IOS'}}})
        print(f'Paket kimliği kaydedildi: {bundle_id}')
    else:
        print(f'Paket kimliği kayıtlı: {bundle_id}')

    apps = call('GET', '/apps', {'filter[bundleId]': bundle_id})['data']
    if not apps:
        sys.exit(
            f'::error::App Store Connect\'te {bundle_id} için uygulama kaydı yok. '
            'appstoreconnect.apple.com → Apps → + → New App: Platform iOS, '
            f'Bundle ID "{bundle_id}", SKU "{bundle_id}". Sonra bu iş akışını yeniden çalıştırın.')
    app_id = apps[0]['id']
    print(f'Uygulama kaydı bulundu: {apps[0]["attributes"]["name"]} ({app_id})')

    builds = call('GET', '/builds', {'filter[app]': app_id, 'sort': '-uploadedDate', 'limit': 50,
                                     'fields[builds]': 'version'})['data']
    highest = max((int(b['attributes']['version']) for b in builds if b['attributes']['version'].isdigit()), default=0)
    build_num = max(highest + 1, int(os.environ.get('GITHUB_RUN_NUMBER', '0')) + 100)
    print(f'Derleme numarası: {build_num} (TestFlight\'taki en büyük: {highest})')
    if os.environ.get('GITHUB_ENV'):
        with open(os.environ['GITHUB_ENV'], 'a') as f:
            f.write(f'BUILD_NUM={build_num}\n')

    # Her CI makinesi yeni bir geliştirme sertifikası ister; öncekinin özel anahtarı o makineyle
    # birlikte silindiği için Xcode onu kullanamaz ve iptal edilmesini ister. Bu hesapta uygulamalar
    # yalnızca CI'da derlendiği için eski GELİŞTİRME sertifikaları iptal edilir. Dağıtım
    # sertifikalarına ve TestFlight / App Store derlemelerine dokunulmaz.
    certs = call('GET', '/certificates', {'filter[certificateType]': 'DEVELOPMENT,IOS_DEVELOPMENT', 'limit': 50})['data']
    for c in certs:
        a = c['attributes']
        print(f'Geliştirme sertifikası iptal: {a.get("name")} ({a.get("certificateType")})')
        call('DELETE', f'/certificates/{c["id"]}', fatal=False)


if __name__ == '__main__':
    main()
