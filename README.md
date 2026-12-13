# 중고나라 카페–앱 연동 프로젝트 | 하윤택

카페 판매자의 연동 신청 과정과 회원 확보 비용, 상품 등록 성과를 살펴보는 인터랙티브 포트폴리오입니다. 체험용 계정과 거래는 모두 가상이며 실제 서비스로 전송되지 않습니다.

## 실행과 배포

- 로컬 확인은 저장소 루트에서 `python3 -m http.server 8000 --directory dist`를 실행하고 http://localhost:8000 을 열면 됩니다.
- Cloudflare Workers의 정적 자산 디렉터리는 `dist`입니다. 별도 빌드 없이 `npx wrangler deploy`로 배포할 수 있습니다.
- Cloudflare Pages는 main 브랜치, 빌드 명령 `exit 0`, 출력 디렉터리 `dist`를 사용합니다.
- [Pretendard 라이선스](dist/pretendard-license.txt)
