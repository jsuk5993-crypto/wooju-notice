우주네 공식 공지 사이트 2027 (롤, 메이플)

[주소]
- 사이트: https://jsuk5993-crypto.github.io/wooju-notice/
- main 브랜치에 올라가면 GitHub Pages에 자동으로 반영됩니다. (Settings → Pages → main / root)

[파일]
- index.html   공지 내용. 글을 고칠 때는 이 파일만 수정하면 됩니다.
- styles.css   디자인. 맨 위 :root 묶음에서 색을 바꿉니다.
- script.js    동작. 맨 위 "자주 바꾸는 값"에서 가입 가능 출생 연도와 닉네임 순서를 바꿉니다.
- lenis.min.js 부드러운 스크롤
- fonts.css    글꼴. wanted-a는 지금 공지에 쓰인 글자, wanted-b는 나머지 한글이라 새 글자를 써도 됩니다.
- licenses.txt 글꼴, Lenis, 아이콘의 라이선스
- assets/2027  그림
  cover.webp                첫 화면 겨울 단체 그림
  night, night-m             밤하늘 배경 (PC용, 휴대폰용)
  logo                       우주네 로고
  bg-*-s, mascot-*           게임 소개 카드의 배경과 마스코트
  og.jpg                     카카오톡과 디스코드 링크 미리보기
  icon-180.png, icon-64.png  휴대폰 홈 화면과 브라우저 탭 아이콘

[고칠 때]
- 단체 그림을 바꾸려면 같은 이름과 같은 비율(6:5)로 key.webp와 key-m.webp를 덮어쓰면 됩니다.
- 수정한 뒤 화면이 그대로면 index.html 안의 ?v=2027-6 숫자를 모두 하나씩 올려 주세요.
- 출생 연도와 닉네임 순서는 index.html의 가입 안내 문구에도 적혀 있으니 함께 고쳐 주세요.

[링크]
- 구인구직방: https://open.kakao.com/o/gxg5MjFh (비밀번호 1107)
- 디스코드: https://discord.gg/JgvXP7QNRu

이전 겨울 에디션은 git 기록(커밋 be5f8f0)에 그대로 남아 있습니다.

[2027 새해 테마]
- newyear.css, newyear.js 두 파일을 index.html과 같은 위치에 둡니다.
- 금빛 별 장식, 눈, 게임별 효과, 읽기 진행 표시와 공지 확인 축하 효과가 들어 있습니다.
- 맨 위 재생 버튼과 맨 아래 움직임 버튼이 연동됩니다.
- GitHub Pages의 기존 게시 경로에 압축을 풀어 index.html과 assets 폴더가 바로 보이도록 올리세요.

[겨울 축제 버전]
첫 화면은 assets/2027/cover.webp를 사용합니다. 겨울 장식은 winter.css, winter.js에서 변경할 수 있습니다.
애니메이션은 새로 열 때 켜지며 우측 상단 버튼으로 제어합니다. 아래쪽 버튼은 숨깁니다.
GitHub Pages에 올릴 때 이 파일과 index.html이 있는 폴더 안의 내용 전체를 게시 경로에 업로드하세요.
[마스코트]
assets/2027/friends.webp는 가입, 수칙, 파티 순으로 배치된 투명 그림입니다. winter.css의 .guide에서 위치와 크기를 바꿀 수 있습니다.

[Winter Festival · 배포]
폴더 자체가 아닌 index.html, assets, 나머지 파일을 함께 게시 경로에 올립니다.
festival.js / festival.css에서 진행 체크, 모바일 파티 예시, 환영 카드와 장면을 관리합니다.
가입 확인 표시는 개인용입니다. 새로 고치면 초기화되며 외부 서비스의 가입 상태를 조회하지 않습니다.
장면 파일은 gate, lodge, board, tent, train, lake.webp입니다.
pals.webp는 여행, 질문, 환영, 인사 순서의 2×2 그림이고 blink.webp는 눈을 감은 3종입니다.

[기념 카드와 마을 길잡이]
club.css / club.js에 첫 방문 인사, 게임 카드 효과, 마스코트, 고양이, 기념 카드 기능이 있습니다.
처음 열 때 같은 탭에서 한 번 인트로가 나옵니다. 마스코트는 ×로 숨기고 하단의 마스코트 켜기로 복구합니다.
카드에는 사용자가 카드에 입력한 이름과 선택한 게임만 담깁니다. 저장 버튼으로 1080×1080 PNG를 만듭니다.
offline-cards.js는 압축 해제 후 파일로 열었을 때만 사용합니다. GitHub Pages에서는 assets의 이미지를 사용합니다.
