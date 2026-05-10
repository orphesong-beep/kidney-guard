# 🫘 Kidney Guard — 배포 가이드

## 필요한 것
- GitHub 계정 (무료)
- Vercel 계정 (무료)
- Anthropic API 키 (console.anthropic.com에서 발급)

---

## 배포 순서

### 1단계 — GitHub에 올리기

1. github.com 접속 → 로그인
2. 우측 상단 **+** → **New repository**
3. Repository name: `kidney-guard`
4. **Public** 선택 → **Create repository**
5. **uploading an existing file** 클릭
6. 이 폴더 안의 파일 전체를 끌어다 놓기
7. **Commit changes** 클릭

### 2단계 — Vercel 배포

1. vercel.com 접속 → GitHub으로 로그인
2. **Add New Project** → kidney-guard 저장소 선택
3. **Deploy** 클릭 (설정 변경 없이)
4. 배포 완료 후 **Settings → Environment Variables**
5. 아래 값 추가:
   - Name: `ANTHROPIC_API_KEY`
   - Value: `sk-ant-...` (본인 API 키)
6. **Save** → **Redeploy**

### 3단계 — 앱처럼 설치

배포 완료 후 생성된 URL (예: kidney-guard.vercel.app)을 폰에서 열고:
- **iPhone**: 하단 공유 버튼 → **홈 화면에 추가**
- **Android**: 메뉴 → **앱 설치** 또는 **홈 화면에 추가**

아이콘이 생기고 앱처럼 실행됩니다.

---

## 비용
- GitHub: 무료
- Vercel: 무료 (월 100GB 트래픽)
- Anthropic API: 사용량에 따라 과금 (매우 저렴, $5 크레딧으로 수개월 사용 가능)
