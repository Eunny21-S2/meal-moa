# 구내식당 웹앱 (1단계 프로토타입)

화면과 이동 흐름을 확인하기 위한 프로토타입입니다. 서버, 인증, DB, 파일 저장은 없으며 모든 데이터는 시연용입니다. 새로고침하면 초기화됩니다.

## 실행

```
npm install
npm run dev
```

표시되는 주소(기본 http://localhost:5173)를 열고 "직원으로 보기" 또는 "요리사로 보기"를 누릅니다.

같은 와이파이의 휴대폰에서 보려면 `npm run dev -- --host`로 실행하고 Network 주소로 접속합니다.

- `npm run build`: 타입 검사와 빌드

## 문서

- `docs/meal-moa-spec.md`: 기획·개발 명세서
- `docs/decisions.md`: 결정 사항과 확인이 필요한 임시 결정
