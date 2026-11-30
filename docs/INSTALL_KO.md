# Third-party Sync (Hardened) 설치 안내

버전: 26.3.3 · 플러그인 ID: `third-party-sync-hardened`

이 수정본은 nightfall-yl의 Third-party Sync 26.3.0을 바탕으로 한 개인용 보안 수정 포크다. 원 제작자가 배포한 공식 업데이트나 Obsidian 공식 Sync가 아니다. 데스크톱과 Android/iOS에서 같은 배포 파일을 사용한다. Obsidian 1.11.4 이상이 필요하다.

## 먼저 기존 자료 확보

1. 기존 Remotely Save로 최신 노트를 모두 로컬에 받아 둔다. PC와 휴대전화의 내용이 다르면 각각 별도로 백업한다.
2. 보관함 전체를 독립된 위치에 복사해 백업한다. 동기화되는 클라우드 폴더만 백업으로 간주하지 않는다.
3. 모든 기기에서 Remotely Save 및 원본 Third-party Sync의 자동 동기화를 끄고 플러그인을 비활성화한다. 수정본과 동시에 실행하지 않는다.
4. 수정본에는 새 동기화 대상을 지정한다. **Dropbox·WebDAV·OneDrive는 새 원격 폴더**, **S3는 다른 자료가 없는 전용 새 버킷**을 사용한다. 이 포크의 S3 설정에는 보관함별 prefix 기능이 없다.

Remotely Save의 암호화 파일과 이 플러그인의 AES-GCM 파일은 호환되지 않는다. 기존 클라우드 사본은 유지하고, 이미 복호화된 로컬 노트를 새 대상으로 올린다. 기존 `data.json`을 통째로 복사하지 않는다.

## 권장: PC와 모바일 모두 BRAT로 설치

공개된 개인 포크의 26.3.3 릴리스를 PC와 모바일에서 설치하는 방법이다. 저장소 README의 소스 복구 한계도 확인한다.

1. 각 기기의 Obsidian에서 **설정 → 커뮤니티 플러그인 → 탐색**으로 들어간다.
2. **BRAT**를 찾아 설치하고 활성화한다.
3. BRAT 설정에서 **Add beta plugin**에 해당하는 추가 버튼을 누른다.
4. 저장소에 다음 값을 입력한다.

   ```text
   Fruitybite/obsidian-third-party-sync-hardened
   ```

5. 특정 버전 선택 기능이 보이면 **26.3.3**를 지정한다. 처음에는 자동 업데이트보다 검증한 버전에 고정하는 편이 낫다.
6. **Third-party Sync (Hardened)**를 설치·활성화한다. 원본 이름인 **Third-party Sync**나 **Remotely Save**가 켜져 있지 않은지 확인한다.

PC와 모바일에서 이 작업을 각각 수행한다. 공개 저장소 설치에는 보통 GitHub 로그인이나 토큰이 필요하지 않다. GitHub 요청 한도 오류가 나면 잠시 후 다시 시도한다. 설치를 위해 계정 쓰기 권한을 부여할 필요는 없다.

Android와 iOS에서도 BRAT를 사용할 수 있으므로 숨겨진 `.obsidian` 폴더를 파일 관리자로 직접 옮기지 않아도 된다. 설정 폴더 동기화를 켜서 다른 기기에 설치 파일을 보내는 방식은 사용하지 않는다. 수정본은 동기화 플러그인 자체 폴더를 전송하지 않는다.

## PC 수동 설치

BRAT 대신 릴리스 ZIP 또는 이 안내와 함께 받은 설치 ZIP을 사용할 수 있다.

1. Obsidian을 완전히 종료한다.
2. `third-party-sync-hardened-26.3.3.zip`을 압축 해제한다.
3. 압축 내부의 `third-party-sync-hardened` 폴더를 보관함의 `.obsidian/plugins/` 아래에 복사한다.
4. 파일 세 개가 다음 위치에 바로 있어야 한다. 폴더가 한 겹 더 중첩되지 않게 한다.

   ```text
   <보관함>/.obsidian/plugins/third-party-sync-hardened/main.js
   <보관함>/.obsidian/plugins/third-party-sync-hardened/manifest.json
   <보관함>/.obsidian/plugins/third-party-sync-hardened/styles.css
   ```

5. Obsidian을 다시 열고 커뮤니티 플러그인 목록에서 **Third-party Sync (Hardened)**를 활성화한다.

기본 설정 폴더를 `.obsidian` 이외의 이름으로 바꿨다면 그 폴더의 `plugins/` 아래에 넣는다. Android에서도 접근 가능한 보관함 경로라면 수동 복사가 가능하지만, iOS는 저장 위치에 따라 접근이 제한될 수 있어 BRAT가 간편하다.

## 이미 26.3.1 또는 26.3.2를 설치했다면

Obsidian을 종료하고 같은 `third-party-sync-hardened` 폴더 안의 `main.js`, `manifest.json`, `styles.css`만 새 파일로 덮어쓴다. **기존 `data.json`이나 플러그인 폴더 전체를 삭제하지 않는다.** 플러그인 ID가 같아 기존 설정을 유지한다. 다시 실행한 뒤 동기화 서비스 목록에서 Dropbox를 선택할 수 있다.

## 26.3.2의 Dropbox 경로 오류에서 업데이트

BRAT에서 26.3.2에 고정한 경우, 추적 중인 저장소의 수정 버튼을 눌러 버전을 26.3.3으로 바꾼 뒤 업데이트한다. Obsidian을 다시 실행하거나 수정본을 껐다 켠다. 기존 Dropbox 대상 폴더·인증·암호화 비밀번호와 data.json은 유지한다. 폴더를 삭제하거나 재인증할 필요는 없다. 먼저 모의 실행으로 계획을 확인한 다음 수동 동기화를 시도한다.

이번 버전은 Dropbox의 표시용 경로만으로 폴더 범위를 판정하던 처리를 고쳤다. 실제 경로 필드와 원래 파일 이름으로 검증하고, 동기화 루트 폴더 자체는 목록에서 제외한다. 폴더 밖 경로·상위 경로 이동·불일치 메타데이터는 계속 차단한다.

## Dropbox 연결: PC·Android·iOS 공통

1. 플러그인 설정의 동기화 서비스를 **Dropbox**로 바꾼다. 서비스 변경 시 자동 동기화가 꺼지고 이 보관함의 이전 동기화 기준 기록이 초기화된다.
2. **Remote Dropbox folder**에 예를 들어 `Notes-Hardened`를 입력하고 **Apply folder**를 누른다. `/`로 시작하지 않는 앱 폴더 기준 하위 경로이며, 모든 기기에서 정확히 같은 값·대소문자를 사용한다. 비워 두면 `<보관함 이름>-Hardened`가 된다.
3. **Connect Dropbox → Open browser**를 누른다. 브라우저의 Dropbox 페이지에서 본인 계정으로 로그인하고 접근을 승인한다.
4. Dropbox가 보여 주는 일회용 코드를 복사해 Obsidian으로 돌아온다. **Authorization code**에 붙여 넣고 **Connect**를 누른다. 휴대전화도 시스템 브라우저와 Obsidian을 오가며 같은 절차를 수행한다. 이 코드를 타인에게 보내지 않는다.
5. **Check connection**으로 확인한다. 계정 정보와 목록을 읽으며 폴더·노트는 생성하거나 수정하지 않는다. 실제 첫 업로드 때 원격 폴더가 생성된다.
6. 아래 순서대로 PC에서 첫 업로드를 완료한 다음, 모바일에서도 같은 Dropbox 계정·원격 하위 폴더·암호화 비밀번호로 연결해 첫 다운로드를 진행한다. 각 기기에서 별도로 승인하며 Remotely Save의 토큰·설정 파일을 복사하지 않는다.

기본 공개 앱 키는 **Remotely Save 0.5.25에서 사용하는 Dropbox 앱 키**다. 비밀 키가 아니며 코드에 비밀번호나 앱 시크릿을 넣지 않았다. 승인 화면에는 Remotely Save 이름이 보일 수 있고, 저장 위치도 그 Dropbox 앱 폴더 안이다. 정확한 상위 앱 폴더 이름은 Dropbox에서 확인한다. `Dropbox app key`를 직접 바꾸면 재인증이 필요하다. 본인 앱을 만들 경우 파일 조회·메타데이터 읽기/쓰기·내용 읽기/쓰기와 계정 정보 읽기 권한이 필요하며, 앱 폴더 접근 방식으로 생성한다. 일반 사용자는 별도 앱 등록 없이 기본 키로 연결할 수 있다.

**같은 앱 폴더를 사용하더라도 기존 Remotely Save 보관함 하위 폴더는 재사용하지 않는다.** 이 수정본은 Dropbox 서비스에 연결되지만 Remotely Save의 암호문을 읽는 기능은 없다. 기존 플러그인으로 복호화해 둔 로컬 자료를 새 `Notes-Hardened` 같은 하위 폴더에 올린다. 이모지가 포함된 파일·폴더 이름은 Dropbox 제한 때문에 먼저 바꿔야 한다. 대소문자만 다른 이름도 함께 둘 수 없다.

**Disconnect**는 이 기기의 Dropbox 토큰을 폐기하고 자동 동기화를 끈다. 클라우드 노트는 삭제하지 않는다. 다른 기기도 사용을 중단하려면 각 기기에서 연결을 해제한다. Dropbox 웹 설정에서 Remotely Save 앱 전체의 접근 권한을 제거하면 기존 플러그인에도 영향을 줄 수 있다.

## 첫 동기화 권장 순서

1. 최신 노트가 모두 있는 PC에서 먼저 설정한다. 수정본의 **설정 폴더 동기화**와 자동 동기화 세 종류는 처음에 끈다.
2. S3/WebDAV 접속정보를 직접 입력하거나 Dropbox·OneDrive에 새로 인증한다. Dropbox 연결 절차는 위 절에 있다. 수정본은 원본의 OAuth 토큰·로컬 DB를 공유하지 않는다. 조직·학교용 OneDrive는 지원하지 않는다.
3. Dropbox·WebDAV·OneDrive의 원격 기본 폴더를 예를 들어 `Notes-Hardened`로 정하고, 모든 기기에서 정확히 같은 값을 사용한다.
4. 종단간 암호화를 사용한다면 다른 곳에서 재사용하지 않는 충분히 긴 무작위 비밀번호를 정한다. 모든 기기에 동일하게 입력하고 별도로 보관한다.
5. PC는 첫 전송에 **incremental push only** 모드를 사용한다. 수정된 **dry run**으로 계획을 확인한 뒤 수동 동기화한다. 새 파일 전송은 덮어쓰기가 아니므로 변경 비율 보호를 끌 필요가 없다.
6. 휴대전화에서는 시험용 새 보관함에 수정본을 설치하고 같은 서비스·대상·암호화 비밀번호를 설정한다. 첫 수신은 **incremental pull only**로 진행한다.
7. 양쪽에서 노트 내용과 첨부파일을 확인하고 시험 노트 하나를 왕복 동기화한다. 정상 동작을 확인한 뒤 평소 운용에 맞춰 양방향 모드와 자동 동기화를 켠다.

보관함 이름을 원격 기본 폴더 대신 사용하는 경우에는 기기별 보관함 이름도 같아야 한다. 설정을 다른 기기로 옮길 때 S3/WebDAV 내보내기 링크에는 비밀번호·키가 포함될 수 있으므로 공개 게시하거나 타인에게 보내지 않는다. Dropbox·OneDrive 인증은 기기별로 수행한다. Dropbox의 앱 키·인증·원격 폴더는 내보내기 링크로 복사하지 않으므로 각 기기에서 직접 맞춘다.

## 수정 내용과 남는 한계

- 외부 링크만 열어서 설정을 바꾸는 기능을 차단했다. 설정 화면에서 직접 가져올 때 변경 목적지·암호화 여부를 확인하고 승인한다. 승인 후 자동 동기화를 끄고 동기화 기준 기록을 초기화한다.
- 가져온 설정에서 Dropbox 앱 키·인증·원격 폴더와 OneDrive 토큰·OAuth 주소·deltaLink·스냅샷·자동 동기화 제어값을 제거한다. Dropbox 요청은 고정 HTTPS 호스트만 사용하며, 토큰은 수정본의 SecretStorage 키에 따로 보관한다. 토큰을 붙이는 Graph 요청 및 토큰 갱신 주소의 Microsoft 호스트를 검증한다.
- 모의 실행은 계획 이후 중단하며, 실행 함수에도 별도 방어 검사를 둔다. 원격 목록 조회 중 폴더를 생성하는 동작도 모의 실행에서는 금지한다. 인증 토큰이 만료되었다면 통상적인 토큰 갱신은 발생할 수 있다.
- 원본·수정본·Remotely Save의 플러그인 폴더를 로컬 목록·원격 목록·이전 동기화 기록·실행 단계에서 제외한다.
- 변경 비율 보호로 중단됐을 때 완료 시각을 갱신하지 않는다. 새 파일 전송은 기존 파일 덮어쓰기·삭제 비율에 포함하지 않는다.
- 감사 당시 발견한 minimatch·fast-xml-parser 의존성을 업데이트했다. 제작 시점 운영 의존성 감사 경고는 0개였다.

AES-GCM의 파일 형식과 PBKDF2 기본 20,000회는 상류와 동일하게 유지했다. 로컬 `data.json`은 여전히 복원 가능한 난독화 파일이며 디스크 자체의 비밀 저장소가 아니다. 이 파일을 공유하면 안 된다. 설정 폴더 동기화를 켜면 다른 일반 플러그인의 설정·코드가 전송될 수 있으므로 필요한 경우에만 사용한다.

소스 및 생성한 배포 번들에 대한 자동 회귀 검사를 통과했다. 실제 Windows·macOS·Android·iOS 앱과 사용자 클라우드 계정을 연결한 실기기 검증까지 수행한 결과는 아니다. 상류 코드에 있던 전체 TypeScript 형식 검사 오류는 별도로 남아 있으며, 배포 빌드·회귀 검사·린트를 검증했다.

## 제거 및 되돌리기

수정본을 비활성화한 뒤 보관함과 원격 사본을 확인한다. 새 원격 저장소를 사용했다면 기존 Remotely Save 저장소와 원본 플러그인 파일은 그대로 남아 있다. 동시에 여러 동기화 플러그인을 켜지 말고, 되돌릴 때도 먼저 현재 노트를 별도로 백업한다.

## 참고

- Dropbox 구현 참고: https://github.com/remotely-save/remotely-save/blob/0.5.25/src/fsDropbox.ts
- Dropbox OAuth: https://docs.dropboxapi.com/dropbox-api/docs/oauth
- 상류 저장소: https://github.com/nightfall-yl/obsidian-third-party-sync
- BRAT: https://github.com/TfTHacker/obsidian42-brat
- BRAT 배포 형식 안내: https://github.com/TfTHacker/obsidian42-brat/blob/main/BRAT-DEVELOPER-GUIDE.md
