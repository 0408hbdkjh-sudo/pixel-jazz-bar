PIXEL JAZZ BAR — 신규 독립 사이트

중요
- 기존 godokhan-gabar 사이트의 파일은 수정하지 않습니다.
- 기존 Supabase 프로젝트와 데이터를 공유하도록 구성했습니다.
- 이 폴더를 새 GitHub 저장소에 업로드한 뒤 새 Vercel 프로젝트로 배포하세요.

1) Supabase 설정
기존 프로젝트의 URL과 anon/public key를 확인합니다.
config.example.js를 복사해 파일명을 config.js로 바꾸고 두 값을 입력합니다.
service_role 키는 절대 사용하지 마세요.

2) 기존 데이터 공유
기존 Supabase 프로젝트의 테이블 letters, unicorn_applications, site_links,
queue_reports, site_settings와 Storage site-music 버킷을 그대로 사용합니다.
기존 RLS 정책과 public.admin_users / is_admin() 설정도 유지해야 합니다.

3) 음악
현재 기존 Storage의 공개 MP3 주소를 app.js에 연결했습니다.
파일 주소가 바뀌었다면 app.js의 MUSIC_URL을 수정하세요.
브라우저 정책상 소리 자동재생은 차단될 수 있으므로 PLAY 버튼을 제공합니다.

4) 배포
- 새 GitHub 저장소 생성
- 이 폴더 안 파일을 저장소 루트에 업로드
- config.js도 함께 업로드 (공개 anon key만 포함)
- Vercel에서 새 프로젝트로 Import
- 기존 프로젝트를 선택하거나 덮어쓰지 말 것

5) 관리자
기존 Supabase Auth 계정과 admin_users 등록 이메일을 재사용합니다.
관리자 화면: /admin.html

참고
이 패키지는 현재 대화에서 확인된 기존 테이블/컬럼 이름을 기준으로 새 UI를 구성한 시작본입니다.
배포 후 실제 RLS 정책 및 스키마에 따라 권한 오류가 발생할 수 있습니다.
