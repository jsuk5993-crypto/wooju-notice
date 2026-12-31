우주네 공식 공지 사이트 2027 (롤, 메이플)

[주소]
- 사이트: https://jsuk5993-crypto.github.io/wooju-notice/
- 메이플 화면으로 바로 열기: 주소 끝에 ?w=maple
- 롤 화면으로 바로 열기: 주소 끝에 ?w=lol
- main 브랜치에 올라가면 GitHub Pages에 자동으로 반영됩니다. (Settings → Pages → main / root)

[파일]
- index.html   공지 내용. 글을 고칠 때는 이 파일만 수정하면 됩니다.
- styles.css   디자인. 맨 위 두 묶음이 롤 재질과 메이플 재질입니다.
- script.js    동작. 맨 위 "자주 바꾸는 값"에서 가입 가능 출생 연도와 닉네임 순서를 바꿉니다.
- scene.js     첫 화면 배경을 움직이는 코드(WebGL). 지원하지 않는 기기에서는 그림이 그대로 보입니다.
- assets/2027  그림
  bg-lol, bg-maple                배경 원화. -m은 휴대폰용, -s는 카드용 작은 크기
  map-lol, map-maple              움직임 지도 (빨강 깊이, 초록 흔들림, 파랑 빛과 구름)
  back-lol, back-maple            본문 뒤에 깔리는 흐린 배경
  mascot-lol, mascot-maple        마스코트. -front는 로고 앞으로 나오는 손과 고양이
  emblem-lol, emblem-maple        3D "우주네" 로고
  frame, rail, btn                3D 창틀, 띠, 버튼 (늘려 쓰는 9조각 그림)
  icons-lol, icons-maple          왼쪽부터 이용수칙 아이콘 8개, 숫자 1~5
  mushroom, slime, leaves         몬스터와 날리는 단풍잎
  og.jpg, icon-180.png            카카오톡과 디스코드 링크 미리보기, 휴대폰 홈 화면 아이콘

수정한 뒤 화면이 그대로면 index.html 안의 ?v=2027-2 숫자를 모두 하나씩 올려 주세요.
출생 연도와 닉네임 순서는 index.html의 가입 순서 문구에도 적혀 있으니 함께 고쳐 주세요.
배경 그림을 바꾸면 움직임 지도(map-*)도 새 그림에 맞춰 다시 만들어야 합니다.
화면 확인은 파일을 더블클릭하지 말고 웹 서버로 열어 주세요. 더블클릭으로 열면 배경이 움직이지 않습니다.

[링크]
- 구인구직방: https://open.kakao.com/o/gxg5MjFh (비밀번호 1107)
- 디스코드: https://discord.gg/JgvXP7QNRu

이전 겨울 에디션은 git 기록(커밋 be5f8f0)에 그대로 남아 있습니다.
