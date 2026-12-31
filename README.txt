우주네 공식 공지 사이트 2027 (롤, 메이플)

[주소]
- 사이트: https://jsuk5993-crypto.github.io/wooju-notice/
- 롤 화면으로 바로 열기: 주소 끝에 ?w=lol
- 메이플 화면으로 바로 열기: 주소 끝에 ?w=maple
- 처음 온 사람에게는 시각에 맞춰 열려요. 6시부터 18시까지는 메이플(아침), 나머지는 롤(밤)
- main 브랜치에 올라가면 GitHub Pages에 자동으로 반영됩니다. (Settings → Pages → main / root)

[콘셉트]
새해 첫 빛이 유리로 만든 "우주네"를 지나가요. 밤에는 깎은 수정(롤), 아침에는 이슬 같은 젤리(메이플)가 됩니다.

[파일]
- index.html   공지 내용. 글을 고칠 때는 이 파일만 수정하면 됩니다.
- styles.css   디자인. 맨 위 두 묶음이 밤 색과 아침 색입니다.
- script.js    동작. 맨 위 "자주 바꾸는 값"에서 가입 가능 출생 연도와 닉네임 순서를 바꿉니다.
- glass.js     첫 화면 유리 글자와 하늘, 본문 뒤의 빛줄기 (WebGL2)
- marble.js    두 게임 유리구슬 (WebGL2)
- lenis.min.js 부드러운 스크롤
- fonts.css    글꼴. wanted-a는 지금 공지에 쓰인 글자, wanted-b는 나머지 한글이라 새 글자를 써도 됩니다.
- licenses.txt 글꼴과 Lenis의 라이선스
- assets/2027  그림
  glass-lol, glass-maple     유리 글자 안에 비치는 그림 (왼쪽부터 우, 주, 네)
  bg-*-s, map-*              유리구슬 안의 그림과 깊이 지도
  num-lol, num-maple         가입 순서의 유리 숫자 1~5
  mascot-lol, mascot-maple   마스코트
  hero                       WebGL2를 지원하지 않는 기기에서 보이는 첫 화면
  og.jpg, icon-180.png       카카오톡과 디스코드 링크 미리보기, 휴대폰 홈 화면 아이콘

수정한 뒤 화면이 그대로면 index.html 안의 ?v=2027-3 숫자를 모두 하나씩 올려 주세요.
출생 연도와 닉네임 순서는 index.html의 가입 순서 문구에도 적혀 있으니 함께 고쳐 주세요.
화면 확인은 파일을 더블클릭하지 말고 웹 서버로 열어 주세요. 더블클릭으로 열면 유리가 보이지 않습니다.

[링크]
- 구인구직방: https://open.kakao.com/o/gxg5MjFh (비밀번호 1107)
- 디스코드: https://discord.gg/JgvXP7QNRu

이전 겨울 에디션은 git 기록(커밋 be5f8f0)에 그대로 남아 있습니다.
