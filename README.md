# 근무달력 테스트 (geunmu-test)

근무표와 교대 달력을 개선하기 위한 테스트 저장소입니다. 운영 사이트와 구분하여 사용합니다.

## 프로젝트 구성

- `index.html`: 웹 앱 진입점, React 및 Firebase 스크립트 로딩
- `app.js`: 근무표, 교대 달력, 개인 설정 및 관리자 화면
- `firebase.js`: Firebase 연결 및 데이터 읽기·저장·구독
- `engine/`: 근무 배치 계산
- `styles.css`: 공통 스타일
- `manifest.json`, `sw.js`: PWA 관련 설정

## 테스트 환경 설정

1. `firebase.js`의 연결 대상이 테스트 프로젝트 `geunmu-test`인지 확인합니다.
2. Realtime Database 주소는 `https://geunmu-test-default-rtdb.asia-southeast1.firebasedatabase.app`를 사용합니다.
3. 테스트 데이터베이스의 접근 규칙은 로그인과 권한 설계에 맞춰 설정합니다. 전체 읽기·쓰기를 공개하는 방식은 사용하지 않습니다.
4. 정적 웹 호스팅에 이 저장소를 배포하고, 실제 접속 주소를 기준으로 로그인 관련 도메인과 Redirect URI를 설정합니다.

Firebase 웹 연결 설정만으로 카카오 로그인이 활성화되지는 않습니다. 카카오 로그인 연동과 접근 권한 구현은 별도 작업입니다.

## 작업 원칙

- 운영 저장소와 운영 Firebase 데이터는 변경하지 않습니다.
- 직원과 근무표 데이터를 수정하기 전에 테스트 Firebase 연결 여부를 확인합니다.
- 기능 개발은 합의한 범위에 따라 진행합니다.
- 버전별 README는 이 파일 하나로 정리합니다. 이전 안내와 변경 이력은 Git 기록에서 확인할 수 있습니다.
