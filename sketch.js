// ==========================================
// 🎮 1. 전역 변수 및 게임 상태
// ==========================================
let gameState = "START"; // 현재 화면 상태
let currentLevel = 1;    // 현재 층수
let currentBGM = null;   // 배경음악 객체
let bounds = { minX: 0, maxX: 0, minY: 0, maxY: 0 }; // 이동 가능 구역
let player, boss;        // 플레이어, 보스 객체

// 동적 생성 객체들 (투사체, 파티클 등)
let entities = {
  tears: [], bossTears: [], bossHazards: [], bossLasers: [], particles: []
};

let itemList = [];       // 전체 아이템 목록
let offeredItems = [];   // 보스 클리어 후 제시되는 아이템
let currentEndingVideoIndex = 0;
let isHappyEnding = false;

let fx = { shakeTime: 0, shakeMagnitude: 0 }; // 화면 흔들림 제어
const KEYS = { W: 87, A: 65, S: 83, D: 68 };  // 이동 키 설정

// 보스 처치 연출용 변수
let bossDeathTimer = 0;
let bossDeathFlash = 0;  // 추가: 보스 사망 시 화면 플래시 강도
let deadBossPos = null, deadBossImg = null, deadBossW = 0, deadBossH = 0;

// 승리 화면 연출용 변수
let victoryConfetti = []; // 추가: 승리 화면 콘페티 효과 배열

// ==========================================
// 💬 2. 스토리 및 텍스트 데이터
// ==========================================
const bossNames = { 1: "슈아", 2: "교수님 메인 PC", 3: "정기철 교수님" };
let dialogueIndex = 0;
let currentScript = [];
const bossScripts = {
  1: ["어? 슝슝아 어떤 일로 정보과학관에 온 거야?", "성적이 F 라서 재검토를 요청하러 왔다고?", "그렇다면... 이 뒤에는 무시무시한게 기다리고 있을거야...", "교수님께 가기 전에 내가 널 테스트해 볼게"],
  2: ["외부 신호 감지. 너는 누구지? 교수님의 에러 한 줄 없는 채점에 불만을 갖는 자가 네 녀석이냐?", "뭐? 자신의 시험지를 확인하러 가겠다고?", "교수님의 데이터 베이스를 수정하려 하다니..", "교수님의 메인 컴퓨터인 내가 네놈을 용서하지 않겠다!!!"],
  3: ["어허, 무슨 일인가? 이 시간에 강의실까지 나를 찾아오고.", "네 성적이 F인데 재 검토가 필요하다고?", "난 자네 성적을 다시 볼 필요가 없네. 모두 내 계획대로 입력된 성적이니까.", "2004년에 GPU 신경망을 구축하는 데에 일조했음에도 자네는 내 수업을 만만하게 생각해왔지..", "대충 AI로만 제작한 과제를 내가 알아채지 못할 거라 생각했나?", "이번 학기 자네의 최종 성적은 이변 없이 F 일 것이라네!"]
};

// UI 버튼 및 설명
let startBtnRect, descBtnRect;
let btnW = 350, btnH = 200;
let showDescWindow = false;
let gameDescription = "[ F학점에 충격받은 숭숭이... 교수님을 찾아 학점을 사수하세요! ]\n\n" +
  "◇ 조작 가이드 ◇\n" +
  "W A S D 이동  /  ← ↑ ↓ → 공격\n\n" +
  "◇ 진행 방법 ◇\n" +
  "층별 보스 처치\n" +
  "➡️ 아이템 선택 ➡️ 다음 층 이동\n\n" +
  "◇ 치트키 ◇\n" +
  "스킵 단축키 P\n\n" +
  "[ 아이ssu 스피드조 (권혁준, 박소미, 양진우) ]\n" +
  "[ 본 콘텐츠는 AI를 이용해 제작했습니다. ]";

// ==========================================
// 📦 3. 에셋 로드 (이미지, 오디오, 비디오)
// ==========================================
const assets = {
  player: {}, boss: {}, items: {}, bg: {},
  ui: { heartFull: null, heartHalf: null, heartEmpty: null, heartW: 42, heartH: 42 },
  bgm: { start: null, boss1_2: null, boss3: null },
  sfx: { gameOver: null, bossClear: null, victory: null, bossLaser: null, bossHazard: null, itemPick: null, bossHit: null, playerHit: null },
  cursor: null, boss2Video: null, boss3Video: null,
  endingVideos: [], happyEndingVideo: null
};

// BGM 재생 및 정지 함수
function playBGM(bgm) {
  if (!bgm || (currentBGM === bgm && currentBGM.isPlaying())) return;
  if (currentBGM && currentBGM.isPlaying()) currentBGM.stop();
  currentBGM = bgm;
  currentBGM.loop();
}
function stopBGM() {
  if (currentBGM && currentBGM.isPlaying()) {
    currentBGM.stop();
    currentBGM = null;
  }
}

function preload() {
  // 이미지 로드
  assets.player.front = loadImage('player_front.png');
  assets.player.back = loadImage('player_back.png');
  assets.player.left = loadImage('player_left.png');
  assets.player.right = loadImage('player_right.png');
  assets.cursor = loadImage('cursor.png');
  
  assets.bg[1] = loadImage('floor1.png');
  assets.bg[2] = loadImage('floor2.png');
  assets.bg[3] = loadImage('floor3.png');
  assets.bg['START'] = loadImage('main_bg.jpg');

  assets.items['startBtn'] = loadImage('start.png');
  assets.items['descBtn'] = loadImage('explain.png');
  assets.items[1] = loadImage('mouse.png');
  assets.items[2] = loadImage('redbull.png');
  assets.items[3] = loadImage('p5.js.png');
  assets.items[4] = loadImage('dice.png');
  assets.items[5] = loadImage('golden_apple.png');

  assets.boss[1] = loadImage('boss1.png');
  assets.boss["2_1"] = loadImage('boss2_phase1.png');
  assets.boss["2_2"] = loadImage('boss2_phase2.png');
  assets.boss["3_1"] = loadImage('boss3_phase1.png');
  assets.boss["3_2"] = loadImage('boss3_phase2.png');

  assets.ui.heartFull = loadImage('heart_full.png');
  assets.ui.heartHalf = loadImage('heart_half.png');
  assets.ui.heartEmpty = loadImage('heart_empty.png');

  // 오디오 로드
  soundFormats('mp3', 'ogg');
  assets.bgm.start = loadSound('main_bgm.mp3');
  assets.bgm.boss1_2 = loadSound('boss1_2_bgm.mp3');
  assets.bgm.boss3 = loadSound('boss3_bgm.mp3');

  assets.sfx.gameOver = loadSound('game_over.mp3');
  assets.sfx.bossClear = loadSound('boss_clear.mp3');
  assets.sfx.victory = loadSound('victory.mp3');
  assets.sfx.bossLaser = loadSound('boss_laser.mp3');
  assets.sfx.bossHazard = loadSound('boss_hazard.mp3');
  assets.sfx.itemPick = loadSound('item_pick.mp3');
  assets.sfx.bossHit = loadSound('boss_hit.mp3');
  assets.sfx.playerHit = loadSound('player_hit.mp3');
}

// ==========================================
// 🚀 4. 메인 루프 (Setup & Draw)
// ==========================================
function setup() {
  createCanvas(windowWidth, windowHeight);
  updateBounds();
  initGame();

  // 효과음 볼륨 조절
  if (assets.sfx.bossLaser) assets.sfx.bossLaser.setVolume(0.3);
  if (assets.sfx.bossHazard) assets.sfx.bossHazard.setVolume(0.2);
  if (assets.sfx.itemPick) assets.sfx.itemPick.setVolume(0.6);
  if (assets.sfx.bossHit) assets.sfx.bossHit.setVolume(0.5);
  if (assets.sfx.playerHit) assets.sfx.playerHit.setVolume(0.4);
  if (assets.sfx.gameOver) assets.sfx.gameOver.setVolume(1.0);
  if (assets.sfx.bossClear) assets.sfx.bossClear.setVolume(0.4);

  // 비디오 에셋 설정
  assets.boss2Video = createVideo('boss2_intro.mp4');
  assets.boss2Video.hide();
  assets.boss2Video.onended(endVideo);

  assets.boss3Video = createVideo('boss3_intro.mp4');
  assets.boss3Video.hide();
  assets.boss3Video.onended(endVideo);

  for (let i = 0; i < 4; i++) {
    assets.endingVideos[i] = createVideo(`bad_ending${i + 1}.mp4`);
    assets.endingVideos[i].hide();
    assets.endingVideos[i].onended(nextEndingVideo);
  }

  assets.happyEndingVideo = createVideo('happy_ending.mp4');
  assets.happyEndingVideo.hide();
  assets.happyEndingVideo.onended(nextEndingVideo);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  updateBounds();
}

function draw() {
  background(25);

  // 게임 진행 중 배경 렌더링
  const playingStates = ["PLAYING", "GAMEOVER", "VICTORY", "TEAM_COMMENTS", "DIALOGUE", "PICKING_ITEM", "BOSS_DEATH"];
  if (playingStates.includes(gameState) && assets.bg[currentLevel]) {
    push();
    imageMode(CORNER);
    noTint();
    image(assets.bg[currentLevel], 0, 0, width, height);
    pop();
  }

  // 상태에 따른 화면 전환
  switch (gameState) {
    case "START": drawStartScreen(); break;
    case "PLAYING": playGame(); break;
    case "BOSS_DEATH": playBossDeath(); break;
    case "PICKING_ITEM": drawItemPickScreen(); break;
    case "TRANSITION": drawTransitionScreen(); break;
    case "VIDEO": drawVideoScreen(); break;
    case "ENDING_VIDEO": drawEndingVideoScreen(); break;
    case "GAMEOVER": drawGameOverScreen(); break;
    case "VICTORY": drawVictoryScreen(); break;
    case "TEAM_COMMENTS": drawTeamCommentsScreen(); break;
    case "DIALOGUE": drawDialogueScreen(); break;
  }
}

// 이동 가능 경계선 업데이트
function updateBounds() {
  bounds.minX = width * 0.1; bounds.maxX = width * 0.9;
  bounds.minY = height * 0.2; bounds.maxY = height * 0.84;
}

// 게임 초기화
function initGame() {
  player = new Player();
  initItems();
  boss = null;
  resetEntities();
  victoryConfetti = []; // 콘페티 초기화
}

// 투사체 및 파티클 초기화
function resetEntities() {
  entities.tears = []; entities.bossTears = [];
  entities.bossHazards = []; entities.bossLasers = []; entities.particles = [];
}

// 보스 대화 시작
function startDialogue() {
  currentScript = bossScripts[currentLevel];
  dialogueIndex = 0;
  gameState = "DIALOGUE";

  if (currentLevel === 1 || currentLevel === 2) playBGM(assets.bgm.boss1_2);
  else if (currentLevel === 3) playBGM(assets.bgm.boss3);
}

// ==========================================
// 🛡️ 5. 클래스 정의 (플레이어, 보스, 스킬)
// ==========================================

// 플레이어
class Player {
  constructor() {
    this.pos = createVector(width / 2, height - 100);
    this.size = 170;
    this.hitboxSize = 60;
    this.speed = 5;
    this.maxHp = 6;
    this.hp = 6;
    this.damage = 1;
    this.fireRate = 15;
    this.fireTimer = 0;
    this.tearSpeed = 7;
    this.isRandomDamage = false;
    this.isMoving = false;
    this.invincibilityTimer = 0;
    this.img = assets.player.front;
  }

  // 이동 및 쿨타임 업데이트
  update() {
    let moveDir = createVector(0, 0);

    if (keyIsDown(KEYS.W)) { moveDir.y -= 1; this.img = assets.player.back; }
    if (keyIsDown(KEYS.S)) { moveDir.y += 1; this.img = assets.player.front; }
    if (keyIsDown(KEYS.A)) { moveDir.x -= 1; this.img = assets.player.left; }
    if (keyIsDown(KEYS.D)) { moveDir.x += 1; this.img = assets.player.right; }

    this.isMoving = moveDir.mag() > 0;
    if (this.isMoving) moveDir.normalize();

    this.pos.add(p5.Vector.mult(moveDir, this.speed));
    this.pos.x = constrain(this.pos.x, bounds.minX + this.hitboxSize / 2, bounds.maxX - this.hitboxSize / 2);
    this.pos.y = constrain(this.pos.y, bounds.minY + this.hitboxSize / 2, bounds.maxY - this.hitboxSize / 2);

    if (this.invincibilityTimer > 0) this.invincibilityTimer--;
    if (this.fireTimer > 0) this.fireTimer--;

    this.handleShooting();
  }

  // 방향키 공격 처리
  handleShooting() {
    let shootDir = createVector(0, 0);
    if (keyIsDown(UP_ARROW)) shootDir.y -= 1;
    else if (keyIsDown(DOWN_ARROW)) shootDir.y += 1;
    else if (keyIsDown(LEFT_ARROW)) shootDir.x -= 1;
    else if (keyIsDown(RIGHT_ARROW)) shootDir.x += 1;

    if (shootDir.mag() > 0 && this.fireTimer <= 0) {
      let finalDmg = this.isRandomDamage ? random(0.5, this.damage * 2.5) : this.damage;
      entities.tears.push(new Tear(this.pos.x, this.pos.y, shootDir, this.tearSpeed, finalDmg, this.isRandomDamage));
      this.fireTimer = this.fireRate;
    }
  }

  // 플레이어 그리기 (무적 깜빡임 포함)
  draw() {
    if (this.invincibilityTimer % 10 < 5) {
      push();
      imageMode(CENTER);
      if (this.invincibilityTimer > 0) tint(255, 100, 100);
      translate(this.pos.x, this.pos.y);
      if (this.isMoving) rotate(sin(frameCount * 0.4) * 0.1);
      image(this.img, 0, 0, this.size, this.size);
      pop();
    }
    UI.drawHearts(this);
    UI.drawStats(this);
  }

  // 피격 처리 로직
  takeDamage() {
    this.hp -= 1;
    this.invincibilityTimer = 60;
    EffectManager.startShake(15, 5);
    EffectManager.spawnParticles(this.pos.x, this.pos.y, [255, 0, 0], 40, 5, 30);
    if (assets.sfx.playerHit) assets.sfx.playerHit.play();

    if (this.hp <= 0) {
      gameState = "GAMEOVER";
      stopBGM();
      if (assets.sfx.gameOver) assets.sfx.gameOver.play();
    }
  }
}

// 보스
class Boss {
  constructor(level) {
    this.level = level;
    if (level === 1) this.maxHp = 50;
    else if (level === 2) this.maxHp = 300;
    else if (level === 3) this.maxHp = 800;
    else this.maxHp = 20;

    this.hp = this.maxHp;
    this.timer = 0;
    this.hitTimer = 0;
    this.isPhase2 = false;
    this.size = level === 1 ? 330 : level === 2 ? 600 : 500;
    this.pos = createVector(width / 2, height / 4);
    this.hitboxSize = this.size * 0.4;
  }

  update() {
    this.timer++;
    if (this.hitTimer > 0) this.hitTimer--;

    if (this.level === 1) this.patternLevel1();
    else if (this.level === 2) this.patternLevel2();
    else if (this.level === 3) this.patternLevel3();
  }

  // 1층 보스: 플레이어 추적 및 기본 탄막
  patternLevel1() {
    let d1 = p5.Vector.sub(player.pos, this.pos).normalize();
    this.pos.add(d1.mult(1.0));

    if (this.timer % 15 === 0) entities.bossTears.push(new BossTear(this.pos, p5.Vector.fromAngle(this.timer * 0.1).mult(4)));
    if (this.timer % 90 === 0) {
      let h = p5.Vector.sub(player.pos, this.pos).heading();
      for (let i = -1; i <= 1; i++) entities.bossTears.push(new BossTear(this.pos, p5.Vector.fromAngle(h + i * 0.3).mult(5)));
    }
  }

  // 2층 보스: 탄막 강화 및 장판 공격 (페이즈 2)
  patternLevel2() {
    if (this.hp <= this.maxHp / 2 && !this.isPhase2) {
      this.isPhase2 = true;
      EffectManager.startShake(15, 5);
      EffectManager.spawnParticles(this.pos.x, this.pos.y, [255, 50, 50], 50, 8, 40);
    }

    this.pos.x = width / 2 + random(-1.5, 1.5);
    this.pos.y = height * 0.25 + random(-1.5, 1.5);

    if (!this.isPhase2) {
      if (this.timer % 50 === 0) entities.bossTears.push(new BossTear(this.pos, p5.Vector.sub(player.pos, this.pos).normalize().mult(7)));
      if (this.timer % 100 === 0) {
        let baseAngle = p5.Vector.sub(player.pos, this.pos).heading();
        for (let i = -1; i <= 1; i++) entities.bossTears.push(new BossTear(this.pos, p5.Vector.fromAngle(baseAngle + i * 0.4).mult(5)));
      }
    } else {
      if (this.timer % 5 === 0) EffectManager.spawnParticles(this.pos.x, this.pos.y, [255, 100, 50], 1, 3, 15);
      if (this.timer % 35 === 0) entities.bossTears.push(new BossTear(this.pos, p5.Vector.sub(player.pos, this.pos).normalize().mult(6)));
      if (this.timer % 50 === 0) {
        for (let i = 0; i < 6; i++) entities.bossTears.push(new BossTear(this.pos, p5.Vector.fromAngle((TWO_PI / 6) * i + (this.timer * 0.03)).mult(4)));
      }
      if (this.timer % 140 === 0) {
        entities.bossHazards.push(new BossHazard(player.pos.x, player.pos.y, 85, 15));
        entities.bossHazards.push(new BossHazard(random(bounds.minX + 50, bounds.maxX - 50), random(bounds.minY + 50, bounds.maxY - 50), 85, 15));
      }
    }
  }

  // 3층 보스: 8방향 탄막 및 레이저 공격
  patternLevel3() {
    if (this.hp <= this.maxHp / 2 && !this.isPhase2) {
      this.isPhase2 = true;
      EffectManager.startShake(20, 6);
      EffectManager.spawnParticles(this.pos.x, this.pos.y, [255, 0, 255], 80, 10, 50);
    }

    if (!this.isPhase2) {
      this.pos.x += cos(this.timer * 0.03) * 3; this.pos.y += sin(this.timer * 0.04) * 2;
      if (this.timer % 30 === 0) {
        let a = (this.timer * 0.05) % TWO_PI;
        entities.bossTears.push(new BossTear(this.pos, p5.Vector.fromAngle(a).mult(5)));
        entities.bossTears.push(new BossTear(this.pos, p5.Vector.fromAngle(a + PI).mult(5)));
      }
      if (this.timer % 160 === 0) {
        for (let i = 0; i < 3; i++) entities.bossHazards.push(new BossHazard(random(bounds.minX + 50, bounds.maxX - 50), random(bounds.minY + 50, bounds.maxY - 50), 90, 0));
      }
      if (this.timer % 150 === 0) {
        let isHoriz = random(1) > 0.5;
        entities.bossLasers.push(new BossLaser(isHoriz, isHoriz ? player.pos.y : player.pos.x, 60));
      }
    } else {
      this.pos.x += cos(this.timer * 0.05) * 3; this.pos.y += sin(this.timer * 0.06) * 2.5;
      this.pos.add(p5.Vector.sub(player.pos, this.pos).normalize().mult(0.4));
      this.pos.x = constrain(this.pos.x, bounds.minX + 50, bounds.maxX - 50);
      this.pos.y = constrain(this.pos.y, bounds.minY + 50, bounds.maxY - 50);

      if (this.timer % 30 === 0) {
        let a = (this.timer * 0.08) % TWO_PI;
        for (let i = 0; i < 3; i++) entities.bossTears.push(new BossTear(this.pos, p5.Vector.fromAngle(a + ((TWO_PI / 3) * i)).mult(4.5)));
      }
      if (this.timer % 130 === 0) {
        entities.bossHazards.push(new BossHazard(player.pos.x, player.pos.y, 80, 0));
        for (let i = 0; i < 2; i++) entities.bossHazards.push(new BossHazard(random(bounds.minX + 50, bounds.maxX - 50), random(bounds.minY + 50, bounds.maxY - 50), 80, 0));
      }
      if (this.timer % 110 === 0) {
        entities.bossLasers.push(new BossLaser(true, player.pos.y, 80));
        entities.bossLasers.push(new BossLaser(false, player.pos.x, 80));
      }
    }
  }

  draw() {
    push();
    imageMode(CENTER);
    if (this.hitTimer > 0) tint(255, 100, 100);

    let imgObj = this.level === 1 ? assets.boss[1] :
                 this.level === 2 ? (this.isPhase2 ? assets.boss["2_2"] : assets.boss["2_1"]) :
                 (this.isPhase2 ? assets.boss["3_2"] : assets.boss["3_1"]);

    let drawWidth = this.size;
    let drawHeight = this.size;
    let drawY = this.pos.y;

    if (this.level === 2) {
      drawY += sin(frameCount * 0.1) * 15;
      drawWidth *= 1.4;
    } else {
      let pulse = map(sin(frameCount * 0.1), -1, 1, 0.95, 1.05);
      drawWidth *= pulse; drawHeight *= pulse;
    }

    if (imgObj) image(imgObj, this.pos.x, drawY, drawWidth, drawHeight);
    pop();
  }
}

// 플레이어 투사체
class Tear {
  constructor(x, y, dir, speed, damage, isYellow) {
    this.pos = createVector(x, y); this.vel = dir.mult(speed);
    this.size = 55; this.damage = damage; this.isYellow = isYellow; this.isDead = false;
  }
  update() {
    this.pos.add(this.vel);
    if (this.pos.x < 0 || this.pos.x > width || this.pos.y < 0 || this.pos.y > height) this.isDead = true;
  }
  draw() {
    push();
    translate(this.pos.x, this.pos.y); rotate(this.vel.heading() + PI * 0.75);
    if (this.isYellow) tint(255, 255, 0);
    imageMode(CENTER); image(assets.cursor, 0, 0, this.size, this.size);
    pop();
  }
}

// 보스 투사체
class BossTear {
  constructor(pos, vel) {
    this.pos = pos.copy(); this.vel = vel; this.size = 22; this.isDead = false;
  }
  update() {
    this.pos.add(this.vel);
    if (frameCount % 3 === 0) EffectManager.spawnParticles(this.pos.x, this.pos.y, [255, 100, 50], 1, 1, 15);
    if (this.pos.x < 0 || this.pos.x > width || this.pos.y < 0 || this.pos.y > height) this.isDead = true;
  }
  draw() {
    push();
    noStroke();
    drawingContext.shadowBlur = 15; drawingContext.shadowColor = color(255, 0, 0);
    fill(255, 0, 0, 150); ellipse(this.pos.x, this.pos.y, this.size * 1.5 + sin(frameCount * 0.3) * 3);
    drawingContext.shadowBlur = 0; fill(255, 200, 200, 255); ellipse(this.pos.x, this.pos.y, this.size * 0.8);
    pop();
  }
}

// 보스 장판 폭발
class BossHazard {
  constructor(x, y, radius, timerStart = 0) {
    this.pos = createVector(x, y); this.radius = radius; this.timer = timerStart; this.isDead = false;
  }
  update() {
    this.timer++;
    if (this.timer === 20 && assets.sfx.bossHazard) assets.sfx.bossHazard.play();
    if (this.timer === 60) {
      EffectManager.startShake(8, 3); EffectManager.spawnParticles(this.pos.x, this.pos.y, [255, 100, 0], 30, 8, 40);
    }
    if (this.timer > 75) this.isDead = true;
  }
  draw() {
    push();
    rectMode(CENTER);
    if (this.timer < 60) {
      let pulse = map(sin(frameCount * 0.3), -1, 1, 0.9, 1.1);
      let progress = map(this.timer, 0, 60, this.radius * 3, this.radius * 2);
      drawingContext.shadowBlur = 20; drawingContext.shadowColor = color(255, 0, 0);
      noStroke(); fill(255, 0, 0, 40); ellipse(this.pos.x, this.pos.y, this.radius * 2 * pulse);
      noFill(); stroke(255, 100, 100, 200); strokeWeight(2); ellipse(this.pos.x, this.pos.y, progress);
      strokeWeight(1); line(this.pos.x - 15, this.pos.y, this.pos.x + 15, this.pos.y); line(this.pos.x, this.pos.y - 15, this.pos.x, this.pos.y + 15);
    } else {
      drawingContext.shadowBlur = 40; drawingContext.shadowColor = color(255, 200, 0);
      noStroke(); fill(255, 150, 0, 180); ellipse(this.pos.x, this.pos.y, this.radius * 2.2 + random(-5, 5));
      fill(255, 255, 200, 255); ellipse(this.pos.x, this.pos.y, this.radius * 1.5);
    }
    pop();
  }
}

// 보스 레이저 (십자 패턴)
class BossLaser {
  constructor(isHorizontal, val, width) {
    this.isHorizontal = isHorizontal; this.val = val; this.width = width; this.timer = 0; this.isDead = false;
  }
  update() {
    this.timer++;
    if (this.timer === 60) { EffectManager.startShake(10, 4); if (assets.sfx.bossLaser) assets.sfx.bossLaser.play(); }
    if (this.timer > 100) this.isDead = true;
  }
  draw() {
    push();
    rectMode(CENTER);
    let cx = this.isHorizontal ? width / 2 : this.val, cy = this.isHorizontal ? this.val : height / 2;
    if (this.timer < 60) {
      let alpha = map(this.timer, 0, 60, 120, 255), previewWidth = map(this.timer, 0, 60, this.width * 0.4, this.width);
      drawingContext.shadowBlur = 15; drawingContext.shadowColor = color(255, 0, 50);
      noStroke(); fill(255, 0, 50, alpha * 0.3);
      if (this.isHorizontal) rect(cx, cy, width, previewWidth); else rect(cx, cy, previewWidth, height);
      noFill(); stroke(255, 50, 50, alpha); strokeWeight(2);
      if (this.isHorizontal) rect(cx, cy, width, previewWidth); else rect(cx, cy, previewWidth, height);
    } else {
      drawingContext.shadowBlur = 30; drawingContext.shadowColor = color(255, 0, 255);
      noStroke(); fill(255, 50, 255, 180 + random(-20, 20));
      let outerWidth = this.width * 1.5 + random(-4, 4);
      if (this.isHorizontal) rect(cx, cy, width, outerWidth); else rect(cx, cy, outerWidth, height);
      drawingContext.shadowBlur = 10; drawingContext.shadowColor = color(255, 255, 255); fill(255, 255, 255, 255);
      let coreWidth = this.width * 0.7 + random(-2, 2);
      if (this.isHorizontal) rect(cx, cy, width, coreWidth); else rect(cx, cy, coreWidth, height);
      if (frameCount % 2 === 0) EffectManager.spawnParticles(this.isHorizontal ? random(0, width) : cx + random(-20, 20), this.isHorizontal ? cy + random(-20, 20) : random(0, height), [255, 150, 255], 3, 5, 20);
    }
    pop();
  }
}

// 화면 흔들림 및 파티클 관리
class EffectManager {
  static startShake(time, mag) { fx.shakeTime = time; fx.shakeMagnitude = mag; }
  static applyShake() {
    if (fx.shakeTime > 0) { translate(random(-fx.shakeMagnitude, fx.shakeMagnitude), random(-fx.shakeMagnitude, fx.shakeMagnitude)); fx.shakeTime--; }
  }
  static spawnParticles(x, y, colorArr, count, speedMax, lifeMax) {
    for (let i = 0; i < count; i++) entities.particles.push({ pos: createVector(x, y), vel: p5.Vector.random2D().mult(random(1, speedMax)), color: colorArr, life: random(lifeMax / 2, lifeMax), maxLife: lifeMax, size: random(3, 8) });
  }
  static updateAndDrawParticles() {
    noStroke();
    for (let i = entities.particles.length - 1; i >= 0; i--) {
      let p = entities.particles[i]; p.pos.add(p.vel); p.life--;
      fill(p.color[0], p.color[1], p.color[2], map(p.life, 0, p.maxLife, 0, 255)); ellipse(p.pos.x, p.pos.y, p.size);
      if (p.life <= 0) entities.particles.splice(i, 1);
    }
  }
}

// UI (체력, 스탯, 보스 피통) 렌더링
class UI {
  static drawHearts(p) {
    let hW = assets.ui.heartW, hH = assets.ui.heartH, spacing = hW * 1.1, startX = 40, startY = 40;
    push(); imageMode(CENTER); noTint();
    for (let i = 0; i < p.maxHp / 2; i++) {
      let hpState = p.hp - (i * 2), imgToDraw = assets.ui.heartEmpty;
      if (hpState >= 2) imgToDraw = assets.ui.heartFull; else if (hpState === 1) imgToDraw = assets.ui.heartHalf;
      if (imgToDraw) image(imgToDraw, startX + i * spacing, startY, hW, hH);
    }
    pop();
  }
  static drawStats(p) {
    push(); fill(255); noStroke(); textSize(max(18, width * 0.015)); textAlign(LEFT, TOP);
    text(`층: ${currentLevel} | 공격력: ${p.damage.toFixed(1)} | 속도: ${p.speed.toFixed(1)}`, 20, 40 + assets.ui.heartH / 2 + 10);
    pop();
  }
  static drawBossHealthBar(b) {
    push(); rectMode(CORNER);
    let barW = width * 0.5, barH = max(20, height * 0.03), x = (width - barW) / 2, y = height - barH - 20;
    fill(50); stroke(0); rect(x, y, barW, barH);
    fill(255, 0, 0); rect(x, y, constrain(map(b.hp, 0, b.maxHp, 0, barW), 0, barW), barH);
    fill(255); noStroke(); textAlign(CENTER, CENTER); textSize(barH * 0.6);
    text(`${bossNames[currentLevel] || `Floor ${currentLevel} Boss`} - HP: ${max(0, b.hp).toFixed(1)} / ${b.maxHp}`, width / 2, y + barH / 2);
    pop();
  }
}

// ==========================================
// ⚔️ 6. 코어 로직 (루프 및 충돌 판정)
// ==========================================

// 삭제 예정 객체들 배열에서 정리
function cleanDeadEntities(arr) {
  for (let i = arr.length - 1; i >= 0; i--) if (arr[i].isDead) arr.splice(i, 1);
}

// 메인 게임 플레이 루프 (업데이트 & 렌더링)
function playGame() {
  push();
  EffectManager.applyShake();

  player.update();
  if (boss) boss.update();

  for (let t of entities.tears) t.update();
  for (let bt of entities.bossTears) bt.update();
  for (let hz of entities.bossHazards) hz.update();
  for (let bl of entities.bossLasers) bl.update();

  cleanDeadEntities(entities.tears);
  cleanDeadEntities(entities.bossTears);
  cleanDeadEntities(entities.bossHazards);
  cleanDeadEntities(entities.bossLasers);

  for (let hz of entities.bossHazards) hz.draw();
  player.draw();

  if (boss) {
    boss.draw();
    for (let bl of entities.bossLasers) bl.draw();
    UI.drawBossHealthBar(boss);
  }

  for (let t of entities.tears) t.draw();
  for (let bt of entities.bossTears) bt.draw();
  EffectManager.updateAndDrawParticles();

  checkCollisions();
  pop();
}

// 충돌 판정 (플레이어 <-> 보스 탄막, 플레이어 탄막 <-> 보스)
function checkCollisions() {
  // 보스 피격 판정
  if (boss) {
    for (let i = entities.tears.length - 1; i >= 0; i--) {
      let t = entities.tears[i];
      if (dist(t.pos.x, t.pos.y, boss.pos.x, boss.pos.y) < (boss.hitboxSize / 2 + t.size / 2)) {
        boss.hp -= t.damage; boss.hitTimer = 5; t.isDead = true;
        EffectManager.spawnParticles(t.pos.x, t.pos.y, [255, 255, 255], 5, 3, 15);
        if (assets.sfx.bossHit) assets.sfx.bossHit.play();
        if (boss.hp <= 0) { triggerBossDeath(); return; }
      }
    }
  }

  // 플레이어 피격 판정
  if (player.invincibilityTimer <= 0) {
    for (let t of entities.bossTears) {
      if (dist(t.pos.x, t.pos.y, player.pos.x, player.pos.y) < (player.hitboxSize / 2 + t.size / 2)) { player.takeDamage(); t.isDead = true; return; }
    }
    if (boss && dist(boss.pos.x, boss.pos.y, player.pos.x, player.pos.y) < (boss.hitboxSize / 2 + player.hitboxSize / 2)) { player.takeDamage(); return; }
    for (let hz of entities.bossHazards) {
      if (hz.timer >= 60 && hz.timer <= 75 && dist(player.pos.x, player.pos.y, hz.pos.x, hz.pos.y) < (hz.radius + player.hitboxSize / 2)) { player.takeDamage(); return; }
    }
    for (let ls of entities.bossLasers) {
      if (ls.timer >= 60) {
        if ((ls.isHorizontal && abs(player.pos.y - ls.val) < (ls.width / 2 + player.hitboxSize / 2)) || (!ls.isHorizontal && abs(player.pos.x - ls.val) < (ls.width / 2 + player.hitboxSize / 2))) { player.takeDamage(); return; }
      }
    }
  }
}

// 보스 사망 시퀀스 시작 (이펙트 대폭 강화)
function triggerBossDeath() {
  stopBGM();
  if (assets.sfx.bossClear) assets.sfx.bossClear.play();

  deadBossPos = boss.pos.copy();
  deadBossImg = boss.level === 1 ? assets.boss[1] : boss.level === 2 ? (boss.isPhase2 ? assets.boss["2_2"] : assets.boss["2_1"]) : (boss.isPhase2 ? assets.boss["3_2"] : assets.boss["3_1"]);
  deadBossW = boss.size; deadBossH = boss.size;
  if (boss.level === 2) deadBossW *= 1.4;

  boss = null;
  gameState = "BOSS_DEATH";
  bossDeathTimer = 120;
  bossDeathFlash = 255; // 화면 눈부심 효과 초기화
  
  EffectManager.startShake(45, 22); // 화면 흔들림 더욱 강하게
  // 거대한 처치 파티클 한 번에 방출
  EffectManager.spawnParticles(deadBossPos.x, deadBossPos.y, [255, 90, 40], 180, 22, 65);
  EffectManager.spawnParticles(deadBossPos.x, deadBossPos.y, [255, 240, 150], 70, 14, 45);
}

// 보스 사망 연출 (폭발, 이중 쇼크웨이브 및 화면 플래시)
function playBossDeath() {
  push();
  EffectManager.applyShake();
  player.update(); player.draw();

  entities.bossTears = []; entities.bossHazards = []; entities.bossLasers = [];
  for (let t of entities.tears) t.update(); cleanDeadEntities(entities.tears); for (let t of entities.tears) t.draw();

  // 1. 강화 이펙트: 시간에 따라 거대하게 뻗어 나가는 원형 충격파(Shockwaves)
  let waveRadius1 = map(bossDeathTimer, 120, 0, 0, width * 0.9);
  let waveRadius2 = map(bossDeathTimer, 120, 0, 0, width * 1.3);
  
  noFill();
  stroke(255, 70, 70, map(bossDeathTimer, 120, 0, 255, 0));
  strokeWeight(6);
  ellipse(deadBossPos.x, deadBossPos.y, waveRadius1);
  
  stroke(255, 220, 100, map(bossDeathTimer, 120, 0, 180, 0));
  strokeWeight(3);
  ellipse(deadBossPos.x, deadBossPos.y, waveRadius2);

  // 2. 보스 이미지가 무작위로 요동치다 거대해지며 페이드아웃되는 연출
  if (deadBossImg) {
    push(); imageMode(CENTER);
    let sizeScale = map(bossDeathTimer, 120, 0, 1.0, 1.6); // 소멸하며 부풀어 오름
    tint(255, 50, 50, map(bossDeathTimer, 0, 120, 0, 255));
    image(deadBossImg, deadBossPos.x + random(-12, 12), deadBossPos.y + random(-12, 12), deadBossW * sizeScale, deadBossH * sizeScale);
    pop();
  }

  // 3. 타이머 작동 중 연쇄 다중 연쇄 폭발 발생
  if (bossDeathTimer % 10 === 0) {
    let rx = deadBossPos.x + random(-deadBossW / 3, deadBossW / 3);
    let ry = deadBossPos.y + random(-deadBossH / 3, deadBossH / 3);
    EffectManager.spawnParticles(rx, ry, [255, random(130, 255), 0], 35, 12, 40);
    EffectManager.spawnParticles(rx, ry, [255, 60, 60], 20, 8, 30);
    EffectManager.startShake(12, 8);
  }
  EffectManager.updateAndDrawParticles();
  
  // 4. 화면 플래시 페이드 아웃 처리
  if (bossDeathFlash > 0) {
    rectMode(CORNER);
    fill(255, 255, 255, bossDeathFlash);
    rect(0, 0, width, height);
    bossDeathFlash -= 8; // 서서히 밝기가 줄어듦
  }
  pop();

  bossDeathTimer--;

  // 사망 연출 종료 후 엔딩 혹은 층 이동
  if (bossDeathTimer <= 0) {
    if (currentLevel === 3) {
      isHappyEnding = player.hp >= (player.maxHp / 2);
      gameState = "ENDING_VIDEO";
      currentEndingVideoIndex = 0;
      if (isHappyEnding) { if (assets.happyEndingVideo) assets.happyEndingVideo.play(); } 
      else { if (assets.endingVideos[currentEndingVideoIndex]) assets.endingVideos[currentEndingVideoIndex].play(); }
    } else {
      upgradePlayer();
      pickOfferedItems();
    }
  }
}

// ==========================================
// 🎁 7. 아이템 및 보상
// ==========================================
function spawnBoss() { boss = new Boss(currentLevel); resetEntities(); }

function upgradePlayer() {
  player.maxHp += 2; player.hp = min(player.maxHp, player.hp + player.maxHp / 2);
  player.damage += 1; player.speed += 0.5;
  if (player.fireRate > 10) player.fireRate -= 4;
}

function initItems() {
  itemList = [
    { id: 1, name: "32000DPI", desc: "투사체 속도 증가", color: [200, 255, 255], img: assets.items[1] },
    { id: 2, name: "개발자의 레드불", desc: "이동 속도 증가", color: [255, 255, 100], img: assets.items[2] },
    { id: 3, name: "피빱닷제스", desc: "공격력 증가", color: [255, 100, 100], img: assets.items[3] },
    { id: 4, name: "random()", desc: "랜덤 공격력 변환", color: [255, 215, 0], img: assets.items[4] },
    { id: 5, name: "황금사과", desc: "최대 체력 증가", color: [255, 150, 200], img: assets.items[5] }
  ];
}

function pickOfferedItems() {
  offeredItems = [];
  if (itemList.length === 0) { gameState = "TRANSITION"; return; }
  let tempItems = [...itemList];
  for (let i = 0; i < min(2, tempItems.length); i++) {
    let idx = int(random(tempItems.length));
    offeredItems.push(tempItems[idx]); tempItems.splice(idx, 1);
  }
  gameState = "PICKING_ITEM";
}

function applyItemEffect(item) {
  if (assets.sfx.itemPick) assets.sfx.itemPick.play(0, 1, 1, 0.15);
  switch (item.id) {
    case 1: player.tearSpeed += 5; break;
    case 2: player.speed += 2.5; break;
    case 3: player.damage += 3.0; break;
    case 4: player.isRandomDamage = true; break;
    case 5: player.maxHp += 4; player.hp = min(player.maxHp, player.hp + 4); break;
  }
  for (let i = itemList.length - 1; i >= 0; i--) if (itemList[i].id === item.id) { itemList.splice(i, 1); break; }
  gameState = "TRANSITION";
}

// ==========================================
// 📺 8. 화면 렌더링 함수들 (UI)
// ==========================================
function drawVideoScreen() {
  background(0); imageMode(CORNER);
  let currentVid = currentLevel === 2 ? assets.boss2Video : assets.boss3Video;
  if (currentVid) image(currentVid, 0, 0, width, height);
  fill(255); noStroke(); textSize(width * 0.01); textAlign(CENTER, BOTTOM); text("화면을 클릭하면 영상이 스킵됩니다.", width / 2, height - 30);
}

function drawEndingVideoScreen() {
  background(0); imageMode(CORNER);
  let currentVid = isHappyEnding ? assets.happyEndingVideo : assets.endingVideos[currentEndingVideoIndex];
  if (currentVid) image(currentVid, 0, 0, width, height);
  fill(255); noStroke(); textSize(width * 0.01); textAlign(CENTER, BOTTOM);
  text(isHappyEnding ? "화면을 클릭하면 스킵됩니다." : "화면을 클릭하면 다음 영상으로 스킵됩니다.", width / 2, height - 30);
}

function nextEndingVideo() {
  if (gameState === "ENDING_VIDEO") {
    if (isHappyEnding) {
      if (assets.happyEndingVideo) assets.happyEndingVideo.stop();
      gameState = "VICTORY"; if (assets.sfx.victory) assets.sfx.victory.play();
    } else {
      if (assets.endingVideos[currentEndingVideoIndex]) assets.endingVideos[currentEndingVideoIndex].stop();
      currentEndingVideoIndex++;
      if (currentEndingVideoIndex < assets.endingVideos.length) assets.endingVideos[currentEndingVideoIndex].play();
      else { gameState = "VICTORY"; if (assets.sfx.victory) assets.sfx.victory.play(); }
    }
  }
}

function drawStartScreen() {
  push(); background(0);
  if (assets.bg['START']) {
    let img = assets.bg['START'], ratio = img.width / img.height;
    let drawW = (width / height > ratio) ? height * ratio : width, drawH = (width / height > ratio) ? height : width / ratio;
    imageMode(CORNER); image(img, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);
  }

  imageMode(CENTER); let centerX = width / 2, btnY = height * 0.83, startBtnX = centerX - (btnW / 2) - 10;
  if (assets.items['startBtn']) {
    let isHover = abs(mouseX - startBtnX) < btnW / 2 && abs(mouseY - btnY) < btnH / 2;
    push(); translate(startBtnX, btnY);
    if (isHover) { scale(1.05); drawingContext.shadowBlur = 50; drawingContext.shadowColor = color(255); } 
    else { drawingContext.shadowBlur = 20; drawingContext.shadowColor = color(255, 100); }
    image(assets.items['startBtn'], 0, 0, btnW, btnH); startBtnRect = { x: startBtnX - btnW / 2, y: btnY - btnH / 2, w: btnW, h: btnH };
    pop();
  }

  let descBtnX = centerX + (btnW / 2) - 50, descBtnY = btnY + 30;
  if (assets.items['descBtn']) {
    let isHover = abs(mouseX - descBtnX) < btnW / 2 && abs(mouseY - descBtnY) < btnH / 2;
    push(); translate(descBtnX, descBtnY);
    if (isHover) { scale(1.05); drawingContext.shadowBlur = 50; drawingContext.shadowColor = color(255); } 
    else { drawingContext.shadowBlur = 20; drawingContext.shadowColor = color(255, 100); }
    image(assets.items['descBtn'], 0, 0, btnW, btnH); descBtnRect = { x: descBtnX - btnW / 2, y: descBtnY - btnH / 2, w: btnW, h: btnH };
    pop();
  }

  if (showDescWindow) drawDescriptionWindow();
  pop();
}

function drawDescriptionWindow() {
  push(); fill(0, 150); rectMode(CORNER); rect(0, 0, width, height);
  rectMode(CENTER); fill(44,11,5,220); noStroke(); drawingContext.shadowBlur = 30; drawingContext.shadowColor = color(255);
  let boxW = width * 0.7, boxH = height * 0.7, boxY = height / 2;
  rect(width / 2, boxY, boxW, boxH, 20); drawingContext.shadowBlur = 0;
  fill(218,147,100); textAlign(CENTER, CENTER); textSize(width * 0.03); text("게임 설명", width / 2, boxY - boxH * 0.4);
  textSize(width * 0.015); text(gameDescription, width / 2, boxY, boxW * 0.8);
  fill(200); textSize(width * 0.012); text("▶ 화면을 클릭하여 닫기", width / 2, boxY + boxH * 0.4);
  pop();
}

function drawTransitionScreen() {
  textAlign(CENTER, CENTER); fill(255); textSize(width * 0.04); text(`${currentLevel}층 클리어!`, width / 2, height / 2 - height * 0.08);
  fill(100, 255, 100); textSize(width * 0.025); text("능력치 상승 & 부분 체력 회복!", width / 2, height / 2);
  fill(200); textSize(width * 0.02); text("화면을 클릭하세요", width / 2, height / 2 + height * 0.08);
}

function drawGameOverScreen() {
  push(); rectMode(CORNER); fill(0, 150); rect(0, 0, width, height); pop();
  textAlign(CENTER, CENTER); fill(255, 50, 50); textSize(width * 0.06); text("Uncaught Error", width / 2, height / 2 - height * 0.1);
  let deathQuotes = [ "do { retry(); } while (isBroken);", "TypeError: player.hp is undefined", "404: Life Not Found", "Stack Overflow: Too many boss tears", "while(true) { suffer(); }", "Process finished with exit code 1", "// TODO: 이번엔 진짜 안 죽기", "SyntaxError: Unexpected Boss Attack", "Git Commit: 'Final_Final_Real_Death'" ];
  fill(200); textSize(width * 0.025); text(deathQuotes[floor(player.maxHp + currentLevel) % deathQuotes.length], width / 2, height / 2);
  fill(255, 200, 0); textSize(width * 0.02); text("> Click to re-deploy your soul", width / 2, height / 2 + height * 0.1);
}

// 승리 화면 효과 추가 (콘페티 축포 및 텍스트 펄스 글로우)
function drawVictoryScreen() {
  push(); rectMode(CORNER); fill(0, 150); rect(0, 0, width, height); pop();

  // 1. 컬러풀 콘페티 파티클 실시간 생성 및 업데이트
  if (victoryConfetti.length < 180) {
    victoryConfetti.push({
      pos: createVector(random(width), random(-60, -10)),
      vel: createVector(random(-2.5, 2.5), random(3.5, 7.5)),
      color: [random(130, 255), random(130, 255), random(255)],
      size: random(7, 13),
      angle: random(TWO_PI),
      spin: random(-0.08, 0.08)
    });
  }

  // 콘페티 렌더링 루프
  push();
  noStroke();
  for (let i = victoryConfetti.length - 1; i >= 0; i--) {
    let c = victoryConfetti[i];
    c.pos.add(c.vel);
    c.angle += c.spin;
    
    // 바닥으로 떨어지면 위에서 재생성시켜 끊김없는 효과 연출
    if (c.pos.y > height) {
      c.pos.y = random(-50, -10);
      c.pos.x = random(width);
      c.vel.y = random(3.5, 7.5);
    }
    
    push();
    translate(c.pos.x, c.pos.y);
    rotate(c.angle);
    fill(c.color[0], c.color[1], c.color[2]);
    rectMode(CENTER);
    rect(0, 0, c.size, c.size * 1.6);
    pop();
  }
  pop();

  // 2. 타이틀 텍스트 연출 (네온 느낌의 글로우 효과 및 크기 펄스)
  let textPulse = sin(frameCount * 0.07) * 6;
  textAlign(CENTER, CENTER); 
  
  push();
  drawingContext.shadowBlur = 45; 
  drawingContext.shadowColor = color(255, 215, 0);
  fill(255, 215, 0); 
  textSize(width * 0.06 + textPulse); 
  text("VICTORY!", width / 2, height / 2 - height * 0.1);
  pop();
  
  fill(255); textSize(width * 0.03); text("슝슝이의 모험을 성공적으로 마쳤습니다!", width / 2, height / 2);
  
  // 3. 부드럽게 반짝이는 하단 안내문
  let blinkAlpha = map(sin(frameCount * 0.09), -1, 1, 100, 255);
  fill(200, 200, 200, blinkAlpha); 
  textSize(width * 0.02); 
  text("화면을 클릭하여 개발자 소감 보기", width / 2, height / 2 + height * 0.1);
}

function drawTeamCommentsScreen() {
  push(); rectMode(CORNER); fill(0, 180); rect(0, 0, width, height);
  textAlign(CENTER, CENTER); fill(255, 215, 0); textSize(width * 0.04); text("- 아이ssu 스피드조 개발 후기 -", width / 2, height * 0.2);
  fill(255); textSize(width * 0.018); let startY = height * 0.4, spacingY = height * 0.1;
  text("권혁준: \"팀 프로젝트로 게임을 만드는 건 처음이었는데, 프로그래밍 역량과 게임 기획 능력을 확인할 수 있는 좋은 기회였습니다.\"", width / 2, startY);
  text("박소미: \"게임의 스토리와 그래픽 디자인을 내 손으로 직접 만들게 될 줄은 몰랐습니다. 직접 만드니 감회가 새로웠습니다.\"", width / 2, startY + spacingY);
  text("양진우: \"PROG_START 한 지 3개월 만에 직접 게임을 만들어야했기에 막막했지만,\n 팀원들과 함께 공부하고 노력하며 만들어낸 결과물을 플레이해보니 정말 뿌듯했습니다.\"", width / 2, startY + spacingY * 2);
  fill(200, 200, 200, map(sin(frameCount * 0.1), -1, 1, 100, 255)); textSize(width * 0.015); text("▶ 화면을 클릭하여 메인 화면으로 돌아가기", width / 2, height * 0.85);
  pop();
}

function drawItemPickScreen() {
  push(); fill(0, 150); rectMode(CORNER); rect(0, 0, width, height); pop();
  textAlign(CENTER, CENTER); fill(255); drawingContext.shadowBlur = 10; drawingContext.shadowColor = color(255);
  textSize(width * 0.04); text("아이템을 선택하세요!", width / 2, height * 0.15); drawingContext.shadowBlur = 0;
  let cardW = width * 0.25, cardH = height * 0.45, spacing = width * 0.3;
  for (let i = 0; i < offeredItems.length; i++) {
    let item = offeredItems[i], x = width / 2 - ((offeredItems.length - 1) * spacing) / 2 + i * spacing, y = (height / 2) + sin((frameCount * 0.05) + i) * 15;
    let isHover = abs(mouseX - x) < cardW / 2 && abs(mouseY - y) < cardH / 2;
    push(); translate(x, y); if (isHover) scale(1.05);
    drawingContext.shadowBlur = isHover ? 50 : 20; drawingContext.shadowColor = color(item.color[0], item.color[1], item.color[2]);
    stroke(item.color[0], item.color[1], item.color[2]); strokeWeight(isHover ? 5 : 2); fill(20, 20, 30, 230);
    rectMode(CENTER); rect(0, 0, cardW, cardH, 20); drawingContext.shadowBlur = 0;
    fill(255); noStroke(); textSize(cardW * 0.1); text(item.name, 0, -cardH * 0.35);
    if (item.img) {
      imageMode(CENTER); let maxAreaW = cardW * 0.6, maxAreaH = cardH * 0.35;
      let ratio = item.img.width / item.img.height, displayW = (ratio > maxAreaW / maxAreaH) ? maxAreaW : maxAreaH * ratio, displayH = (ratio > maxAreaW / maxAreaH) ? maxAreaW / ratio : maxAreaH;
      push(); if (isHover) rotate(sin(frameCount * 0.1) * 0.1); image(item.img, 0, -cardH * 0.05, displayW, displayH); pop();
    }
    fill(item.color[0], item.color[1], item.color[2]); textSize(cardW * 0.07); text(item.desc, 0, cardH * 0.25, cardW * 0.8);
    pop();
  }
}

function drawDialogueScreen() {
  push(); rectMode(CORNER); fill(0, 200); rect(0, 0, width, height); fill(0); rect(0, 0, width, height * 0.1); rect(0, height * 0.9, width, height * 0.1); pop();
  let bossImg = currentLevel === 1 ? assets.boss[1] : currentLevel === 2 ? assets.boss["2_1"] : assets.boss["3_1"];
  if (bossImg) {
    push(); imageMode(CENTER);
    let bW = 350, bH = 350, bY = height * 0.4;
    if (currentLevel === 2) { bH = 550; bW = 715; bY = height * 0.25; } else if (currentLevel === 3) { bH = 650; bW = 650; bY = height * 0.3; }
    drawingContext.shadowBlur = 60; drawingContext.shadowColor = currentLevel === 1 ? color(100, 255, 100) : currentLevel === 2 ? color(255, 50, 50) : color(200, 50, 255);
    image(bossImg, width / 2, bY + sin(frameCount * 0.05) * 15, bW, bH); pop();
  }
  push(); rectMode(CENTER);
  let boxW = width * 0.7, boxH = height * 0.22, boxY = height * 0.76;
  drawingContext.shadowBlur = 30; drawingContext.shadowColor = color(0, 0, 0); fill(20, 20, 25, 230); stroke(150, 150, 150, 100); strokeWeight(2);
  rect(width / 2, boxY, boxW, boxH, 15);
  drawingContext.shadowBlur = 10; fill(10, 10, 15, 240); stroke(150, 150, 150, 100); rect(width / 2 - boxW / 2 + 120, boxY - boxH / 2, 200, 45, 10);
  noStroke(); fill(255, 215, 0); textAlign(CENTER, CENTER); textSize(max(18, width * 0.015)); text(bossNames[currentLevel] || "Unknown", width / 2 - boxW / 2 + 120, boxY - boxH / 2);
  drawingContext.shadowBlur = 5; fill(255); textSize(max(24, width * 0.015)); text(currentScript[dialogueIndex], width / 2, boxY + 5);
  fill(200, 200, 200, map(sin(frameCount * 0.1), -1, 1, 100, 255)); textSize(max(14, width * 0.012)); text("▶ 스페이스바를 눌러 넘어가기", width / 2, boxY + boxH * 0.38); pop();
}

// ==========================================
// 🖱️ 9. 사용자 입력 처리 (마우스, 키보드)
// ==========================================
function mousePressed() {
  userStartAudio(); // 브라우저 오디오 정책 우회
  if (gameState === "START") {
    if (!currentBGM || !currentBGM.isPlaying()) playBGM(assets.bgm.start);
    if (showDescWindow) showDescWindow = false;
    else {
      if (startBtnRect && mouseX > startBtnRect.x && mouseX < startBtnRect.x + startBtnRect.w && mouseY > startBtnRect.y && mouseY < startBtnRect.y + startBtnRect.h) startDialogue();
      if (descBtnRect && mouseX > descBtnRect.x && mouseX < descBtnRect.x + descBtnRect.w && mouseY > descBtnRect.y && mouseY < descBtnRect.y + descBtnRect.h) showDescWindow = true;
    }
  } else if (gameState === "PICKING_ITEM") {
    let cardW = width * 0.25, cardH = height * 0.45, spacing = width * 0.3;
    for (let i = 0; i < offeredItems.length; i++) {
      let x = width / 2 - ((offeredItems.length - 1) * spacing) / 2 + i * spacing;
      if (abs(mouseX - x) < cardW / 2 && abs(mouseY - height / 2) < cardH / 2) applyItemEffect(offeredItems[i]);
    }
  } else if (gameState === "TRANSITION") {
    currentLevel++; player.pos = createVector(width / 2, height - 100); stopBGM();
    if (currentLevel === 2) { gameState = "VIDEO"; assets.boss2Video.play(); } 
    else if (currentLevel === 3) { gameState = "VIDEO"; assets.boss3Video.play(); } 
    else startDialogue();
  } else if (gameState === "VIDEO") endVideo();
  else if (gameState === "ENDING_VIDEO") nextEndingVideo();
  else if (gameState === "GAMEOVER" || gameState === "TEAM_COMMENTS") { currentLevel = 1; initGame(); gameState = "START"; showDescWindow = false; playBGM(assets.bgm.start); }
  else if (gameState === "VICTORY") {
    gameState = "TEAM_COMMENTS";
    victoryConfetti = []; // 다음 씬 이동 전 콘페티 리스트 비우기
  }
}

function endVideo() {
  if (gameState === "VIDEO") {
    if (currentLevel === 2 && assets.boss2Video) assets.boss2Video.stop();
    if (currentLevel === 3 && assets.boss3Video) assets.boss3Video.stop();
    startDialogue();
  }
}

function keyPressed() {
  if (keyCode === ENTER) fullscreen(!fullscreen());
  if (gameState === "DIALOGUE" && keyCode === 32) {
    dialogueIndex++;
    if (dialogueIndex >= currentScript.length) { spawnBoss(); gameState = "PLAYING"; }
  }
  // 치트키 (보스 즉시 처치)
  if ((key === 'p' || key === 'P') && gameState === "PLAYING" && boss) triggerBossDeath();
}
