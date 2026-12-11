const $ = (s) => document.querySelector(s);
const sections = {
  about: ["THE PORTRAIT ROOM", "About Me", "about"],
  history: ["THE CHRONICLE", "My History", "history"],
  pets: ["THE GARDEN", "My Pets", "pets"],
  awards: ["THE TREASURY", "Achievements", "awards"],
  travels: ["THE ATLAS ROOM", "My Travels", "travels"],
  guestbook: ["THE GUEST HALL", "Guestbook", "guestbook"]
};
const defaults = {
  welcome: "평범한 하루부터 오래 간직하고 싶은 순간까지, 나에 관한 이야기를 차곡차곡 모아두는 공간입니다.",
  about: "안녕하세요! 이곳은 나를 소개하는 작은 공간입니다. 좋아하는 것, 관심사, 나의 성격 등을 적어보세요.",
  history: "나에게 의미 있었던 순간들을 시간순으로 기록해 보세요.",
  pets: "함께하는 반려동물의 이름과 성격, 귀여운 에피소드를 기록해 보세요.",
  awards: "참여한 대회, 수상 내역, 스스로 뿌듯했던 성취를 기록해 보세요.",
  travels: "여행한 장소와 날짜, 기억에 남는 순간을 기록해 보세요."
};
let content = {...defaults};
let supabase = null;
let currentUser = null;

if (window.supabase && window.SUPABASE_URL?.startsWith("https://") && !window.SUPABASE_URL.includes("YOUR_")) {
  supabase = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
}

function makePetals() {
  const layer = $("#petals");
  for (let i = 0; i < 22; i++) {
    const petal = document.createElement("i");
    petal.className = "petal";
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.animationDelay = `${Math.random() * 18}s`;
    petal.style.animationDuration = `${12 + Math.random() * 13}s`;
    petal.style.setProperty("--drift", `${-70 + Math.random() * 140}px`);
    layer.appendChild(petal);
  }
}
makePetals();

async function loadContent() {
  if (!supabase) return;
  const { data } = await supabase.from("palace_content").select("content").eq("id", 1).maybeSingle();
  if (data?.content) content = {...defaults, ...data.content};
  $("#welcome-text").textContent = content.welcome;
}

function setAuthUI() {
  $("#auth-status").textContent = currentUser ? "관리자 모드" : "방문자 모드";
  $("#login-open").classList.toggle("hidden", !!currentUser);
  $("#logout").classList.toggle("hidden", !currentUser);
  let edit = $("#edit-open");
  if (currentUser && !edit) {
    edit = document.createElement("button");
    edit.id = "edit-open";
    edit.className = "text-button";
    edit.textContent = "기록 편집";
    edit.addEventListener("click", openEditor);
    $(".top-actions").appendChild(edit);
  } else if (!currentUser && edit) edit.remove();
}

function showPage(page) {
  $("#home").classList.add("hidden");
  $("#detail").classList.remove("hidden");
  const [kicker, title, key] = sections[page];
  $("#detail-kicker").textContent = kicker;
  $("#detail-title").textContent = title;
  const body = $("#detail-content");
  body.replaceChildren();
  if (page === "guestbook") {
    renderGuestbook(body);
    return;
  }
  const p = document.createElement("p");
  p.className = "story-text";
  p.textContent = content[key] || defaults[key];
  body.appendChild(p);
  if (currentUser) {
    const edit = document.createElement("button");
    edit.className = "enter-button";
    edit.textContent = "이 기록 편집하기";
    edit.addEventListener("click", openEditor);
    body.appendChild(edit);
  }
}
document.querySelectorAll(".room-card").forEach(btn => btn.addEventListener("click", () => showPage(btn.dataset.page)));
$("#back-home").addEventListener("click", () => {
  $("#detail").classList.add("hidden");
  $("#home").classList.remove("hidden");
  window.scrollTo({top: 0, behavior: "smooth"});
});

$("#login-open").addEventListener("click", () => {
  if (!supabase) {
    $("#login-message").textContent = "먼저 config.js에 Supabase 설정을 입력하세요. 자세한 방법은 README를 확인하세요.";
    $("#login-dialog").showModal();
    return;
  }
  $("#login-message").textContent = "";
  $("#login-dialog").showModal();
});
$("#login-close").addEventListener("click", () => $("#login-dialog").close());
$("#login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!supabase) return;
  $("#login-message").textContent = "로그인 중...";
  const {data, error} = await supabase.auth.signInWithPassword({
    email: $("#email").value, password: $("#password").value
  });
  if (error) { $("#login-message").textContent = "로그인에 실패했어요. 이메일과 비밀번호를 확인해 주세요."; return; }
  currentUser = data.user;
  setAuthUI();
  $("#login-dialog").close();
  await loadContent();
});
$("#logout").addEventListener("click", async () => {
  if (supabase) await supabase.auth.signOut();
  currentUser = null;
  setAuthUI();
});


async function renderGuestbook(body) {
  const intro = document.createElement("p");
  intro.className = "story-text";
  intro.textContent = "궁전을 방문해 주셔서 감사합니다. 따뜻한 한마디를 남겨주세요.";
  body.appendChild(intro);

  const form = document.createElement("form");
  form.className = "guestbook-form";
  form.innerHTML = '<label>닉네임<input name="nickname" maxlength="40" required placeholder="이름 또는 별명"></label><label>코멘트<textarea name="message" maxlength="500" rows="3" required placeholder="방문 소감을 남겨주세요."></textarea></label><button class="enter-button" type="submit">방명록 남기기 ✧</button><p class="form-message" aria-live="polite"></p>';
  body.appendChild(form);
  const message = form.querySelector(".form-message");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!supabase) {
      message.textContent = "방명록 저장을 사용하려면 Supabase 설정을 먼저 완료해 주세요.";
      return;
    }
    const nickname = form.elements.nickname.value.trim();
    const note = form.elements.message.value.trim();
    const {error} = await supabase.from("guestbook").insert({nickname, message: note});
    if (error) {
      message.textContent = "등록하지 못했어요. 잠시 후 다시 시도해 주세요.";
      return;
    }
    form.reset();
    message.textContent = "소중한 코멘트가 등록되었습니다!";
    await loadGuestbookList(list);
  });

  const list = document.createElement("div");
  list.className = "guestbook-list";
  body.appendChild(list);
  await loadGuestbookList(list);
}
async function loadGuestbookList(list) {
  list.replaceChildren();
  if (!supabase) {
    const note = document.createElement("p");
    note.className = "form-message";
    note.textContent = "방명록을 실제로 저장하고 보려면 Supabase 연결이 필요합니다.";
    list.appendChild(note);
    return;
  }
  const {data, error} = await supabase.from("guestbook").select("nickname,message,created_at").order("created_at", {ascending: false}).limit(50);
  if (error) {
    const note = document.createElement("p");
    note.className = "form-message";
    note.textContent = "방명록을 불러오지 못했어요. 데이터베이스 설정을 확인해 주세요.";
    list.appendChild(note);
    return;
  }
  if (!data.length) {
    const empty = document.createElement("p");
    empty.className = "form-message";
    empty.textContent = "아직 첫 번째 방명록이 없어요. 첫 방문자가 되어주세요!";
    list.appendChild(empty);
  }
  data.forEach(entry => {
    const article = document.createElement("article");
    article.className = "guest-note";
    const name = document.createElement("strong");
    name.textContent = entry.nickname;
    const date = document.createElement("small");
    date.textContent = new Date(entry.created_at).toLocaleDateString("ko-KR");
    const text = document.createElement("p");
    text.textContent = entry.message;
    article.append(name, date, text);
    list.appendChild(article);
  });
}

function openEditor() {
  $("#edit-welcome").value = content.welcome;
  $("#edit-about").value = content.about;
  $("#edit-history").value = content.history;
  $("#edit-pets").value = content.pets;
  $("#edit-awards").value = content.awards;
  $("#edit-travels").value = content.travels;
  $("#edit-message").textContent = "";
  $("#edit-dialog").showModal();
}
$("#edit-close").addEventListener("click", () => $("#edit-dialog").close());
$("#edit-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!supabase || !currentUser) return;
  const next = {
    welcome: $("#edit-welcome").value,
    about: $("#edit-about").value,
    history: $("#edit-history").value,
    pets: $("#edit-pets").value,
    awards: $("#edit-awards").value,
    travels: $("#edit-travels").value
  };
  const {error} = await supabase.from("palace_content").upsert({
    id: 1, owner_id: currentUser.id, content: next
  });
  if (error) {
    $("#edit-message").textContent = "저장하지 못했어요. Supabase 설정과 데이터베이스 정책을 확인해 주세요.";
    return;
  }
  content = next;
  $("#welcome-text").textContent = content.welcome;
  $("#edit-message").textContent = "저장되었습니다!";
  if (!$("#detail").classList.contains("hidden")) {
    const pageKey = Object.keys(sections).find(k => sections[k][1] === $("#detail-title").textContent);
    if (pageKey) showPage(pageKey);
  }
});

async function init() {
  if (supabase) {
    const {data} = await supabase.auth.getSession();
    currentUser = data.session?.user || null;
    supabase.auth.onAuthStateChange((_event, session) => {
      currentUser = session?.user || null;
      setAuthUI();
    });
    await loadContent();
  }
  setAuthUI();
}
init();