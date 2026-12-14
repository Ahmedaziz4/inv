// توقيت الفرح بتوقيت القاهرة (UTC+02:00) - عدّل الساعة هنا إذا لزم الأمر
const WEDDING_DATE = new Date("2027-01-15T19:00:00+02:00").getTime();

const countdownGrid = document.getElementById("countdown-grid");
const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");

function pad(num) {
  return String(num).padStart(2, "0");
}

let timerId = null;

function updateCountdown() {
  const diff = WEDDING_DATE - Date.now();

  if (diff <= 0) {
    countdownGrid.outerHTML = '<div class="countdown-done">ألف مبروك! اليوم يوم الفرح</div>';
    if (timerId !== null) {
      clearInterval(timerId);
    }
    return false;
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  daysEl.textContent = pad(days);
  hoursEl.textContent = pad(hours);
  minutesEl.textContent = pad(minutes);
  secondsEl.textContent = pad(seconds);
  return true;
}

if (updateCountdown()) {
  timerId = setInterval(updateCountdown, 1000);
}

// تشغيل أغنية الفرح بدءًا من الثانية 17 مع زر تشغيل/إيقاف
const START_TIME_SECONDS = 17;
const song = document.getElementById("wedding-song");
const musicBtn = document.getElementById("music-toggle-btn");
const musicIcon = document.getElementById("music-icon");
const musicLabel = document.getElementById("music-label");

const PLAY_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>';
const PAUSE_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';

let startApplied = false;

function ensureStartTime() {
  if (!startApplied && song.readyState >= 1) {
    if (song.currentTime < START_TIME_SECONDS) {
      song.currentTime = START_TIME_SECONDS;
    }
    startApplied = true;
  }
}

function updateMusicUI(isPlaying, blocked = false) {
  musicBtn.classList.toggle("is-playing", isPlaying);
  musicBtn.classList.toggle("needs-interaction", !isPlaying && blocked);
  musicBtn.setAttribute("aria-pressed", String(isPlaying));
  musicIcon.innerHTML = isPlaying ? PAUSE_SVG : PLAY_SVG;
  if (isPlaying) {
    musicLabel.textContent = "إيقاف الأغنية";
  } else {
    musicLabel.textContent = blocked ? "اضغط لتشغيل الأغنية" : "تشغيل الأغنية";
  }
}

async function startSong() {
  ensureStartTime();
  try {
    await song.play();
    updateMusicUI(true);
    return true;
  } catch (err) {
    updateMusicUI(false, true);
    return false;
  }
}

function removeUnlockListeners() {
  document.removeEventListener("click", handleFirstInteraction);
  document.removeEventListener("touchend", handleFirstInteraction);
  document.removeEventListener("keydown", handleFirstInteraction);
}

function handleFirstInteraction(event) {
  removeUnlockListeners();
  // إذا ضغط المستخدم على الزر نفسه، سيتولى معالج الزر التشغيل دون تكرار
  if (event.target && event.target.closest("#music-toggle-btn")) {
    return;
  }
  if (song.paused) {
    startSong();
  }
}

song.addEventListener("loadedmetadata", ensureStartTime);

song.addEventListener("ended", () => {
  song.currentTime = START_TIME_SECONDS;
  startSong();
});

musicBtn.addEventListener("click", async () => {
  removeUnlockListeners();
  if (song.paused) {
    await startSong();
  } else {
    song.pause();
    updateMusicUI(false);
  }
});

updateMusicUI(false);

// محاولة التشغيل التلقائي فور فتح الصفحة، وإذا منعه المتصفح يبدأ مع أول لمسة أو ضغطة
(async () => {
  const started = await startSong();
  if (!started) {
    document.addEventListener("click", handleFirstInteraction, { once: true });
    document.addEventListener("touchend", handleFirstInteraction, { once: true });
    document.addEventListener("keydown", handleFirstInteraction, { once: true });
  }
})();
