# The Spring Palace

중세 유럽의 봄 궁전을 테마로 만든 개인 소개 웹사이트 시작 프로젝트입니다.

## 포함된 기능
- 꽃잎이 천천히 흩날리는 애니메이션
- 궁전 분위기의 반응형 메인 페이지와 6개 메뉴
- 관리자 이메일/비밀번호 로그인 UI
- Supabase 데이터베이스에 자기소개, 역사, 반려동물, 수상 내역, 여행 기록 저장
- Supabase Row Level Security로 소유자만 기록 수정 가능하도록 설계

## 1. GitHub에 올리기
1. GitHub에서 새 저장소(repository)를 만듭니다.
2. 이 폴더 안의 파일을 모두 저장소에 업로드합니다.
3. 저장소의 **Settings → Pages**로 이동합니다.
4. Build and deployment에서 **Deploy from a branch**를 선택합니다.
5. Branch는 `main`, 폴더는 `/ (root)`로 설정하고 Save를 누릅니다.
6. 잠시 기다리면 GitHub Pages 주소가 만들어집니다.

## 2. 관리자 로그인과 저장 기능 연결하기
1. Supabase에서 새 프로젝트를 만듭니다.
2. Supabase의 **Project Settings → API**에서 Project URL과 anon/public key를 복사합니다.
3. `config.js`의 `YOUR_SUPABASE_PROJECT_URL`, `YOUR_SUPABASE_ANON_KEY`를 실제 값으로 바꿉니다.
4. Supabase의 **SQL Editor**에서 `supabase.sql` 전체를 실행합니다.
5. Supabase의 **Authentication → Providers → Email**에서 이메일 로그인을 켭니다.
6. 공개 회원가입은 비활성화하고, **Authentication → Users**에서 본인 관리자 계정을 직접 추가합니다.
7. 추가한 이메일과 비밀번호로 사이트에서 관리자 로그인을 합니다.
8. 로그인한 뒤 상단의 **기록 편집** 버튼으로 내용을 수정하고 저장합니다.

중요: 공개 회원가입을 열어두면 안 됩니다. 관리자 계정은 Supabase 대시보드에서 직접 만든 계정만 사용하세요. `anon/public key`는 프런트엔드에 들어갈 수 있지만, `service_role` 키는 절대 `config.js`나 GitHub에 올리면 안 됩니다. 실제 권한 보호는 Supabase RLS 정책이 담당합니다.

## 3. 디자인과 콘텐츠 바꾸기
- 색상, 배경, 글꼴, 애니메이션: `style.css`
- 메인 문구와 메뉴: `index.html`
- 꽃잎 개수와 동작, 화면 기능: `script.js`
- Supabase 연결 정보: `config.js`

소개/역사/반려동물/수상/여행 기록은 관리자만 편집할 수 있고, 방명록은 방문자가 닉네임과 코멘트를 남기고 모두가 읽을 수 있도록 Supabase에 저장됩니다.
