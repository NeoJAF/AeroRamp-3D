// PROYECTO: AeroRamp 3D - Simulador Operacional de Rampa TALMA / Jorge Chávez
// MOTOR: p5.js / WebGL - Cinemática Vectorial, Raycasting 2D/3D y Flota GSE (4 Unidades)

let eqActivo = 0;
let clickInicialX = 0;
let clickInicialY = 0;

let equipos = [
  {
    id: 1,
    x: -5.5,
    z: 12.0,
    angulo: 0,
    nombre: "TLM-TR-158 (Tractor TLD)",
    tipo: "Tractor de Arrastre",
    energia: "GLP Dual - 88%",
    operador: "Asignado - Turno A",
    enERA: false,
    screenX: 0,
    screenY: 0
  },
  {
    id: 2,
    x: 6.5,
    z: -14.0,
    angulo: 0,
    nombre: "TLM-FA-042 (Faja Rampa)",
    tipo: "Faja Transportadora",
    energia: "Diésel Hidráulico - 92%",
    operador: "Asignado - Bodega",
    enERA: false,
    screenX: 0,
    screenY: 0
  },
  {
    id: 3,
    x: -11.5,
    z: 5.5,
    angulo: 90,
    nombre: "TLM-ES-019 (Escalera Pax)",
    tipo: "Escalera Motorizada ABS",
    energia: "Eléctrica 80V - 95%",
    operador: "Posición Puerta 1L",
    enERA: false,
    screenX: 0,
    screenY: 0
  },
  {
    id: 4,
    x: 11.0,
    z: 8.5,
    angulo: -45,
    nombre: "TLM-GP-084 (Planta GPU)",
    tipo: "Generador 400Hz / 28VDC",
    energia: "Diésel Cummins - 79%",
    operador: "Soporte Cabina Proa",
    enERA: false,
    screenX: 0,
    screenY: 0
  }
];

const ERA_SEMI_X = 9.8;
const ERA_SEMI_Z = 17.5;

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  angleMode(DEGREES);
  perspective(60, width / height, 1, 12000);
  reiniciarCamara();
}

function reiniciarCamara() {
  camera(380, -460, 740, 0, -20, 0, 0, 1, 0);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  perspective(60, width / height, 1, 12000);
}

function draw() {
  background(58, 68, 84);
  ambientLight(115, 120, 128);
  directionalLight(255, 250, 240, 0.45, 0.85, -0.5);
  directionalLight(90, 105, 125, -0.5, -0.4, 0.6);

  orbitControl(2.2, 2.2, 1.3);
  procesarEntradas();

  for (let eq of equipos) {
    eq.enERA = evaluarColisionERA(eq.x, eq.z);
  }

  push();
  scale(20);

  dibujarPlataforma();
  dibujarAnilloERA();
  dibujarAeronave();

  dibujarTractorTalma(equipos[0], eqActivo === 0);
  dibujarFajaTalma(equipos[1], eqActivo === 1);
  dibujarEscaleraTalma(equipos[2], eqActivo === 2);
  dibujarGPUTalma(equipos[3], eqActivo === 3);
  pop();

  actualizarHUD();
  actualizarInspector();
}

function evaluarColisionERA(px, pz) {
  return ((px * px) / (ERA_SEMI_X * ERA_SEMI_X) + (pz * pz) / (ERA_SEMI_Z * ERA_SEMI_Z)) <= 1.0;
}

// PROYECCIÓN MATRICIAL 3D A PANTALLA 2D PARA SELECCIÓN POR CLIC (RF05)
function registrarProyeccion2D(eq, offsetY) {
  let mv = _renderer.uMVMatrix.mat4;
  let p = _renderer.uPMatrix.mat4;

  let vx = mv[4] * offsetY + mv[12];
  let vy = mv[5] * offsetY + mv[13];
  let vz = mv[6] * offsetY + mv[14];
  let vw = mv[7] * offsetY + mv[15];

  let cx = p[0] * vx + p[4] * vy + p[8] * vz + p[12] * vw;
  let cy = p[1] * vx + p[5] * vy + p[9] * vz + p[13] * vw;
  let cw = p[3] * vx + p[7] * vy + p[11] * vz + p[15] * vw;

  if (cw !== 0) {
    let ndcX = cx / cw;
    let ndcY = cy / cw;
    eq.screenX = (ndcX + 1.0) * 0.5 * width;
    eq.screenY = (1.0 - ndcY) * 0.5 * height;
  }
}

function mousePressed() {
  clickInicialX = mouseX;
  clickInicialY = mouseY;
}

function mouseReleased() {
  if (dist(mouseX, mouseY, clickInicialX, clickInicialY) < 8) {
    let mejorIndice = -1;
    let menorDistancia = 65;

    for (let i = 0; i < equipos.length; i++) {
      let d1 = dist(mouseX, mouseY, equipos[i].screenX, equipos[i].screenY);
      let d2 = dist(mouseX, mouseY, equipos[i].screenX, height - equipos[i].screenY);
      let d = min(d1, d2);
      if (d < menorDistancia) {
        menorDistancia = d;
        mejorIndice = i;
      }
    }

    if (mejorIndice !== -1) {
      eqActivo = mejorIndice;
    }
  }
}

// CINEMÁTICA ALINEADA AL FRENTE (+Z LOCAL)
function procesarEntradas() {
  let eq = equipos[eqActivo];
  let paso = 0.14;
  let pasoGiro = 2.2;

  if (keyIsDown(UP_ARROW)) {
    eq.x += sin(eq.angulo) * paso;
    eq.z += cos(eq.angulo) * paso;
  }
  if (keyIsDown(DOWN_ARROW)) {
    eq.x -= sin(eq.angulo) * paso;
    eq.z -= cos(eq.angulo) * paso;
  }
  if (keyIsDown(LEFT_ARROW)) {
    eq.x -= cos(eq.angulo) * paso;
    eq.z += sin(eq.angulo) * paso;
  }
  if (keyIsDown(RIGHT_ARROW)) {
    eq.x += cos(eq.angulo) * paso;
    eq.z -= sin(eq.angulo) * paso;
  }

  if (keyIsDown(81)) eq.angulo += pasoGiro; // Q: gira a la izquierda
  if (keyIsDown(69)) eq.angulo -= pasoGiro; // E: gira a la derecha
}

function keyPressed() {
  if (key === '1') eqActivo = 0;
  if (key === '2') eqActivo = 1;
  if (key === '3') eqActivo = 2;
  if (key === '4') eqActivo = 3;
  if (key === 'r' || key === 'R') reiniciarCamara();
}

// GEOMETRÍA AUXILIAR (CONO TRUNCADO)
function cilindroTruncado(rBase, rTope, alto, lados = 28) {
  let mitad = alto / 2;
  beginShape(TRIANGLE_STRIP);
  for (let i = 0; i <= lados; i++) {
    let a = (i * 360) / lados;
    let ca = cos(a);
    let sa = sin(a);
    normal(ca, 0, sa);
    vertex(rBase * ca, mitad, rBase * sa);
    vertex(rTope * ca, -mitad, rTope * sa);
  }
  endShape();
}

// PLATAFORMA DE HORMIGÓN ICAO
function dibujarPlataforma() {
  push();
  noStroke();
  rotateX(90);
  fill(76, 80, 86);
  plane(96, 96);
  pop();

  push();
  stroke(52, 55, 60);
  strokeWeight(1);
  for (let i = -48; i <= 48; i += 6) {
    line(i, -0.01, -48, i, -0.01, 48);
    line(-48, -0.01, i, 48, -0.01, i);
  }
  pop();

  push();
  translate(0, -0.03, 0);
  noStroke();
  fill(245, 200, 15);
  box(0.22, 0.02, 82);
  pop();

  push();
  translate(0, -0.035, 6.2);
  noStroke();
  fill(225, 40, 40);
  box(4.2, 0.02, 0.45);
  pop();

  for (let ladoX of [-14.5, 14.5]) {
    push();
    translate(ladoX, -0.03, -8.0);
    noFill();
    stroke(235, 238, 242);
    strokeWeight(1.8);
    rotateX(90);
    rectMode(CENTER);
    rect(0, 0, 7.0, 14.0);
    pop();
  }
}

function dibujarAnilloERA() {
  let invasion = equipos.some(e => e.enERA);
  push();
  translate(0, -0.06, 0);
  rotateX(90);
  noFill();
  strokeWeight(3);
  if (invasion) {
    stroke(255, 30, 30);
  } else {
    stroke(215, 65, 65);
  }
  beginShape();
  for (let i = 0; i < 360; i += 5) {
    vertex(ERA_SEMI_X * cos(i), ERA_SEMI_Z * sin(i), 0);
  }
  endShape(CLOSE);
  pop();
}

// GEOMETRÍA AERODINÁMICA TRAPEZOIDAL (ALAS Y ESTABILIZADORES CON FLECHA)
function dibujarSuperficieAlar(envergadura, cuerdaRaiz, cuerdaPunta, espRaiz, espPunta, flechaZ, diedroY, lado) {
  let x0 = 0;
  let x1 = lado * envergadura;
  let y0 = 0;
  let y1 = -diedroY; // -Y es arriba en WebGL

  // Bordes de ataque (+Z) y fuga (-Z) en raíz y punta
  let zAtaqueRaiz = cuerdaRaiz * 0.45;
  let zFugaRaiz   = -cuerdaRaiz * 0.55;
  let zAtaquePunta = zAtaqueRaiz - flechaZ;
  let zFugaPunta   = zAtaquePunta - cuerdaPunta;

  let hr = espRaiz * 0.5;
  let hp = espPunta * 0.5;

  // Cara superior (-Y)
  beginShape(TRIANGLES);
  normal(0, -1, 0);
  vertex(x0, y0 - hr, zAtaqueRaiz);
  vertex(x1, y1 - hp, zAtaquePunta);
  vertex(x1, y1 - hp, zFugaPunta);

  vertex(x0, y0 - hr, zAtaqueRaiz);
  vertex(x1, y1 - hp, zFugaPunta);
  vertex(x0, y0 - hr, zFugaRaiz);

  // Cara inferior (+Y)
  normal(0, 1, 0);
  vertex(x0, y0 + hr, zAtaqueRaiz);
  vertex(x1, y1 + hp, zFugaPunta);
  vertex(x1, y1 + hp, zAtaquePunta);

  vertex(x0, y0 + hr, zAtaqueRaiz);
  vertex(x0, y0 + hr, zFugaRaiz);
  vertex(x1, y1 + hp, zFugaPunta);

  // Borde de ataque (+Z)
  normal(0, 0, 1);
  vertex(x0, y0 - hr, zAtaqueRaiz);
  vertex(x0, y0 + hr, zAtaqueRaiz);
  vertex(x1, y1 + hp, zAtaquePunta);

  vertex(x0, y0 - hr, zAtaqueRaiz);
  vertex(x1, y1 + hp, zAtaquePunta);
  vertex(x1, y1 - hp, zAtaquePunta);

  // Borde de fuga (-Z)
  normal(0, 0, -1);
  vertex(x0, y0 - hr, zFugaRaiz);
  vertex(x1, y1 - hp, zFugaPunta);
  vertex(x1, y1 + hp, zFugaPunta);

  vertex(x0, y0 - hr, zFugaRaiz);
  vertex(x1, y1 + hp, zFugaPunta);
  vertex(x0, y0 + hr, zFugaRaiz);
  endShape();
}

// AIRBUS A320neo LATAM CON GEOMETRÍA AERODINÁMICA CORREGIDA
function dibujarAeronave() {
  const FUSELAJE_Y = -3.65;
  push();
  translate(0, FUSELAJE_Y, 0);
  noStroke();

  dibujarTrenesA320();

  // Fuselaje central cilíndrico
  push();
  translate(0, 0, 0.2);
  rotateX(90);
  fill(246, 248, 252);
  cylinder(1.65, 12.6, 36, 1);
  pop();

  // Carena ventral (belly fairing bajo las alas)
  push();
  translate(0, 0.55, 0.2);
  scale(1.45, 0.72, 4.2);
  fill(218, 223, 230);
  sphere(1.0, 24, 18);
  pop();

  // Sección delantera cónica hacia cabina (rotateX(-90) orienta el tope hacia +Z)
  push();
  translate(0, 0.08, 7.45);
  rotateX(-90);
  fill(246, 248, 252);
  cilindroTruncado(1.65, 1.06, 1.9, 32);
  pop();

  // Radomo / nariz aerodinámica afilada en la punta (+Z)
  push();
  translate(0, 0.22, 8.35);
  scale(1.06, 0.98, 1.85);
  fill(246, 248, 252);
  sphere(1.0, 28, 20);
  pop();

  // Parabrisas frontal de cabina (4 paneles en ángulo sobre el cono delantero)
  for (let ladoX of [-0.34, 0.34]) {
    push();
    translate(ladoX, -0.56, 7.68);
    rotateX(-30);
    rotateY(ladoX > 0 ? -18 : 18);
    fill(24, 30, 38);
    box(0.52, 0.34, 0.08);
    pop();

    // Ventana lateral de cabina
    push();
    translate(ladoX * 2.75, -0.44, 7.12);
    rotateY(ladoX > 0 ? -72 : 72);
    fill(24, 30, 38);
    box(0.56, 0.28, 0.08);
    pop();
  }

  // Ventanillas de pasajeros, puertas y franja LATAM en ambos costados
  for (let ladoX of [-1.64, 1.64]) {
    let signo = ladoX > 0 ? 1 : -1;
    for (let zw = -4.6; zw <= 5.4; zw += 0.46) {
      push();
      translate(ladoX, -0.26, zw);
      fill(28, 34, 44);
      box(0.04, 0.22, 0.14);
      pop();
    }
    for (let zp of [6.0, -5.2]) {
      push();
      translate(ladoX, -0.15, zp);
      fill(200, 205, 212);
      box(0.03, 0.95, 0.50);
      pop();
    }
    // Librea LATAM lateral
    push();
    translate(ladoX + signo * 0.01, -0.56, 4.4);
    fill(224, 30, 64);
    box(0.03, 0.14, 1.6);
    translate(0, 0.18, -0.2);
    fill(20, 30, 72);
    box(0.03, 0.14, 1.3);
    pop();
  }

  // Cono de cola trasero (estrechándose hacia -Z)
  push();
  translate(0, -0.08, -8.35);
  rotateX(90);
  fill(246, 248, 252);
  cilindroTruncado(1.65, 0.72, 4.5, 32);
  pop();

  // Punta APU de cola con colores LATAM
  push();
  translate(0, -0.18, -11.65);
  rotateX(90);
  fill(20, 30, 72);
  cilindroTruncado(0.72, 0.22, 2.1, 28);
  pop();

  // Estabilizador vertical (barrido hacia atrás +26° hacia -Z)
  push();
  translate(0, -2.55, -10.35);
  rotateX(26);
  fill(20, 30, 72);
  box(0.20, 4.4, 2.2);
  translate(0, 0.15, 0.10);
  fill(224, 30, 64);
  box(0.22, 1.0, 2.1);
  translate(0, -0.85, 0.08);
  fill(248, 248, 252);
  box(0.23, 0.50, 1.95);
  pop();

  // Estabilizadores horizontales de cola (barridos hacia atrás)
  for (let lado of [-1, 1]) {
    push();
    translate(lado * 0.45, -0.25, -10.7);
    fill(228, 232, 240);
    dibujarSuperficieAlar(4.8, 1.85, 0.72, 0.14, 0.07, 1.75, 0.15, lado);
    pop();
  }

  // Alas principales trapezoidales con flecha trasera, winglets y turbinas LEAP
  for (let lado of [-1, 1]) {
    push();
    translate(lado * 1.25, 0.35, 0.45);
    fill(232, 236, 242);
    dibujarSuperficieAlar(12.2, 3.65, 1.05, 0.34, 0.12, 4.35, 0.75, lado);

    // Winglet (Sharklet A320neo) en la punta del ala
    push();
    translate(lado * 12.2, -1.42, -3.25);
    rotateZ(lado * 14);
    rotateX(18);
    fill(20, 30, 72);
    box(0.10, 1.45, 0.72);
    translate(0, -0.35, 0);
    fill(224, 30, 64);
    box(0.12, 0.42, 0.74);
    pop();

    // Turbina CFM LEAP-1A adelantada bajo el borde de ataque
    push();
    translate(lado * 4.1, 0.72, 0.85);
    dibujarTurbinaLEAP();
    pop();
    pop();
  }
  pop();
}

function dibujarTurbinaLEAP() {
  push();
  // Pilón aerodinámico de sujeción al ala
  push();
  translate(0, -0.78, -0.35);
  fill(215, 220, 228);
  box(0.24, 0.72, 2.35);
  translate(0, -0.18, 0.35);
  fill(238, 241, 246);
  box(0.28, 0.42, 1.55);
  pop();

  // Carenado exterior hueco (perfil aerodinámico con curva frontal y estrechamiento trasero)
  noStroke();
  // Sección delantera (toma de aire +Z)
  push();
  translate(0, 0, 1.05);
  rotateX(-90);
  fill(245, 247, 250);
  cilindroTruncado(0.92, 0.80, 0.65, 32);
  pop();

  // Cuerpo central de la góndola
  push();
  translate(0, 0, 0.15);
  rotateX(-90);
  fill(245, 247, 250);
  cilindroTruncado(0.88, 0.92, 1.15, 32);
  pop();

  // Sección trasera de cubierta (fan cowl aft)
  push();
  translate(0, 0, -0.88);
  rotateX(-90);
  fill(236, 240, 245);
  cilindroTruncado(0.74, 0.88, 0.90, 32);
  pop();

  // Revestimiento acústico interior oscuro (túnel de admisión hueco)
  push();
  translate(0, 0, 0.78);
  rotateX(-90);
  fill(58, 62, 70);
  cilindroTruncado(0.75, 0.78, 1.15, 32);
  pop();

  // Labio metálico frontal de admisión (en plano XY mirando hacia +Z)
  push();
  translate(0, 0, 1.36);
  fill(198, 205, 214);
  torus(0.79, 0.065, 24, 24);
  pop();

  // Fondo oscuro del compresor detrás de los álabes
  push();
  translate(0, 0, 0.35);
  rotateX(90);
  fill(22, 25, 30);
  cylinder(0.74, 0.08, 28, 1);
  pop();

  // 24 Álabes del fan delantero inclinados
  push();
  translate(0, 0, 0.56);
  fill(48, 52, 60);
  for (let i = 0; i < 24; i++) {
    push();
    rotateZ(i * 15);
    translate(0.44, 0, 0);
    rotateX(32);
    box(0.54, 0.11, 0.025);
    pop();
  }
  pop();

  // Cono central aerodinámico (spinner) apuntando hacia +Z con espiral blanca
  push();
  translate(0, 0, 0.74);
  rotateX(90);
  fill(28, 31, 36);
  cone(0.24, 0.56, 24, 1);
  translate(0, 0.16, 0.11);
  fill(245, 247, 250);
  sphere(0.035);
  pop();

  // Núcleo metálico de escape (core nozzle) y cono trasero apuntando hacia -Z
  push();
  translate(0, 0, -1.55);
  rotateX(-90);
  fill(92, 98, 108);
  cilindroTruncado(0.54, 0.68, 0.48, 28);
  pop();

  push();
  translate(0, 0, -1.96);
  rotateX(-90);
  fill(72, 77, 86);
  cilindroTruncado(0.42, 0.54, 0.35, 28);
  pop();

  // Cono central de escape trasero (-Z)
  push();
  translate(0, 0, -2.28);
  rotateX(-90);
  fill(62, 66, 74);
  cone(0.26, 0.68, 24, 1);
  pop();
  pop();
}

function dibujarTrenesA320() {
  push();
  translate(0, 0, 6.2);
  push();
  translate(0, 1.85, 0);
  fill(175, 182, 190);
  cylinder(0.11, 2.9, 16, 1);
  pop();

  push();
  translate(0, 2.1, 0.18);
  fill(255, 252, 210);
  sphere(0.12);
  pop();

  const yRuedaProa = 3.27;
  push();
  translate(0, yRuedaProa, 0);
  rotateZ(90);
  fill(140, 145, 152);
  cylinder(0.07, 0.65, 12, 1);
  pop();

  for (let sx of [-0.26, 0.26]) {
    push();
    translate(sx, yRuedaProa, 0);
    rotateY(90);
    fill(25, 27, 30);
    torus(0.26, 0.12, 16, 14);
    rotateX(90);
    fill(195, 200, 208);
    cylinder(0.16, 0.14, 14, 1);
    pop();
  }
  pop();

  const yRuedaPpal = 3.17;
  for (let lado of [-2.35, 2.35]) {
    push();
    translate(lado, 0, -0.6);
    push();
    translate(0, 1.75, 0);
    fill(170, 176, 185);
    cylinder(0.15, 2.8, 16, 1);
    pop();

    push();
    translate(0, yRuedaPpal, 0);
    rotateZ(90);
    fill(130, 135, 142);
    cylinder(0.09, 0.85, 12, 1);
    pop();

    for (let sx of [-0.34, 0.34]) {
      push();
      translate(sx, yRuedaPpal, 0);
      rotateY(90);
      fill(25, 27, 30);
      torus(0.34, 0.14, 18, 14);
      rotateX(90);
      fill(195, 200, 208);
      cylinder(0.21, 0.16, 14, 1);
      pop();
    }
    pop();
  }
}

// RUEDAS COMUNES GSE
function dibujarRuedasGSE(ancho, largo, radio) {
  for (let dx of [-ancho * 0.5, ancho * 0.5]) {
    for (let dz of [-largo * 0.36, largo * 0.36]) {
      push();
      translate(dx, -radio, dz);
      rotateY(90);
      fill(26, 28, 32);
      torus(radio * 0.72, radio * 0.28, 16, 14);
      rotateX(90);
      fill(185, 190, 198);
      cylinder(radio * 0.48, radio * 0.32, 14, 1);
      fill(45, 48, 55);
      cylinder(radio * 0.22, radio * 0.36, 10, 1);
      pop();
    }
  }
}

// UNIDAD 1: TRACTOR TLD TALMA
function dibujarTractorTalma(eq, activo) {
  push();
  translate(eq.x, 0, eq.z);
  rotateY(eq.angulo);
  registrarProyeccion2D(eq, -1.2);

  if (activo) {
    push();
    noFill();
    stroke(38, 255, 89);
    strokeWeight(1.5);
    translate(0, -1.35, 0);
    box(3.2, 2.7, 4.4);
    pop();
  }

  noStroke();
  const r = 0.42;
  dibujarRuedasGSE(2.1, 3.2, r);

  push();
  translate(0, -(r + 0.42), 0);
  fill(238, 240, 244);
  box(2.1, 0.82, 3.2);
  pop();

  for (let lado of [-1.06, 1.06]) {
    push();
    translate(lado, -(r + 0.45), 0.35);
    fill(18, 88, 168);
    box(0.03, 0.24, 1.35);
    translate(0, -0.14, 0);
    fill(45, 175, 65);
    box(0.04, 0.08, 0.85);
    pop();

    push();
    translate(lado, -(r + 0.68), 0.85);
    fill(248, 208, 15);
    box(0.04, 0.20, 0.85);
    pop();
  }

  push();
  translate(0, -(r + 0.26), 1.64);
  fill(248, 202, 12);
  box(2.16, 0.48, 0.18);
  for (let sx of [-0.75, -0.35, 0.05, 0.45, 0.85]) {
    push();
    translate(sx, 0, 0.08);
    rotateZ(40);
    fill(25, 27, 30);
    box(0.13, 0.42, 0.05);
    pop();
  }
  pop();

  push();
  translate(0, -(r + 0.56), 1.62);
  fill(42, 45, 50);
  box(1.15, 0.38, 0.06);
  for (let lx of [-0.82, 0.82]) {
    push();
    translate(lx, 0, 0.02);
    fill(255, 252, 200);
    sphere(0.11);
    pop();
  }
  pop();

  push();
  translate(0, -(r + 0.95), 0.58);
  rotateX(22);
  fill(220, 224, 230);
  box(1.55, 0.45, 0.35);
  pop();

  push();
  translate(-0.38, -(r + 1.22), 0.42);
  rotateX(60);
  fill(25, 27, 30);
  torus(0.19, 0.035, 14, 12);
  pop();

  for (let sx of [-0.42, 0.42]) {
    push();
    translate(sx, -(r + 1.02), -0.15);
    fill(32, 35, 40);
    box(0.55, 0.48, 0.55);
    pop();
  }
  for (let lado of [-0.95, 0.95]) {
    push();
    translate(lado, -(r + 1.05), -0.35);
    fill(248, 202, 12);
    box(0.06, 0.42, 0.95);
    pop();
  }

  push();
  translate(0, -(r + 0.85), -1.22);
  fill(248, 202, 12);
  box(1.88, 0.14, 0.68);
  pop();

  for (let dz of [-1.08, -1.42]) {
    push();
    translate(0, -(r + 1.08), dz);
    rotateZ(90);
    fill(190, 196, 204);
    cylinder(0.20, 1.55, 18, 1);
    pop();
  }

  push();
  translate(0.78, -(r + 1.45), -0.55);
  fill(248, 202, 12);
  cylinder(0.035, 1.25, 10, 1);
  translate(0, -0.68, 0);
  fill(255, 145, 0);
  sphere(0.13);
  pop();
  pop();
}

// UNIDAD 2: FAJA TRANSPORTADORA TALMA
function dibujarFajaTalma(eq, activo) {
  push();
  translate(eq.x, 0, eq.z);
  rotateY(eq.angulo);
  registrarProyeccion2D(eq, -1.3);

  if (activo) {
    push();
    noFill();
    stroke(38, 255, 89);
    strokeWeight(1.5);
    translate(0, -1.45, 0);
    box(2.6, 2.9, 5.6);
    pop();
  }

  noStroke();
  const r = 0.38;
  dibujarRuedasGSE(1.85, 3.6, r);

  // Chasis principal
  push();
  translate(0, -(r + 0.36), -0.1);
  fill(238, 240, 244);
  box(1.8, 0.72, 3.5);
  pop();

  // Franjas corporativas TALMA laterales y parachoques amarillo
  for (let lado of [-0.91, 0.91]) {
    push();
    translate(lado, -(r + 0.38), -0.1);
    fill(18, 88, 168);
    box(0.03, 0.22, 2.6);
    translate(0, -0.13, 0);
    fill(45, 175, 65);
    box(0.04, 0.08, 2.2);
    pop();
  }
  push();
  translate(0, -(r + 0.22), 1.68);
  fill(248, 202, 12);
  box(1.86, 0.38, 0.16);
  for (let lx of [-0.68, 0.68]) {
    push();
    translate(lx, -0.24, 0.02);
    fill(255, 252, 200);
    sphere(0.09);
    pop();
  }
  pop();

  // Puesto de conducción lateral izquierdo (despejado de la faja)
  push();
  translate(-0.58, -(r + 0.88), 0.75);
  fill(32, 35, 40);
  box(0.44, 0.40, 0.44);
  translate(0, -0.12, 0.42);
  rotateX(55);
  torus(0.15, 0.03, 12, 10);
  pop();

  // Baliza ámbar en esquina trasera izquierda (sin cruzar la banda)
  push();
  translate(-0.78, -(r + 1.15), -1.55);
  fill(248, 202, 12);
  cylinder(0.03, 0.85, 10, 1);
  translate(0, -0.46, 0);
  fill(255, 145, 0);
  sphere(0.11);
  pop();

  // Soporte trasero y pistón hidráulico delantero bajo la faja
  push();
  translate(0.24, -(r + 0.78), -1.15);
  fill(70, 75, 82);
  box(0.55, 0.24, 0.35);
  pop();

  push();
  translate(0.24, -(r + 1.02), 0.78);
  rotateX(36);
  fill(175, 182, 190);
  cylinder(0.08, 0.92, 14, 1);
  pop();

  // Estructura inclinada de la faja transportadora (+19° eleva el frente +Z)
  push();
  translate(0.24, -(r + 1.38), 0.25);
  rotateX(19);

  // Largueros laterales amarillos
  for (let sx of [-0.46, 0.46]) {
    push();
    translate(sx, 0, 0);
    fill(248, 202, 12);
    box(0.10, 0.26, 4.9);
    // Baranda superior de guía
    translate(0, -0.22, 0);
    fill(230, 182, 10);
    box(0.05, 0.05, 4.7);
    pop();
  }

  // Cama metálica y banda de caucho negra con listones de tracción
  fill(60, 65, 72);
  box(0.82, 0.16, 4.8);
  push();
  translate(0, -0.10, 0);
  fill(26, 28, 32);
  box(0.78, 0.06, 4.75);
  fill(75, 80, 88);
  for (let bz = -2.1; bz <= 2.1; bz += 0.35) {
    push();
    translate(0, -0.04, bz);
    box(0.74, 0.03, 0.06);
    pop();
  }
  pop();

  // Rodillos extremos delantero y trasero
  for (let rz of [-2.42, 2.42]) {
    push();
    translate(0, 0, rz);
    rotateZ(90);
    fill(165, 172, 180);
    cylinder(0.13, 0.94, 16, 1);
    pop();
  }
  pop();
  pop();
}

// UNIDAD 3: ESCALERA DE PASAJEROS TALMA
function dibujarEscaleraTalma(eq, activo) {
  push();
  translate(eq.x, 0, eq.z);
  rotateY(eq.angulo);
  registrarProyeccion2D(eq, -1.7);

  if (activo) {
    push();
    noFill();
    stroke(38, 255, 89);
    strokeWeight(1.5);
    translate(0, -1.85, 0);
    box(2.7, 3.7, 5.4);
    pop();
  }

  noStroke();
  const r = 0.40;
  dibujarRuedasGSE(2.05, 3.8, r);

  // Chasis base del camión escalera
  push();
  translate(0, -(r + 0.38), -0.1);
  fill(238, 240, 244);
  box(2.0, 0.74, 4.2);
  pop();

  // Librea TALMA y estabilizadores hidráulicos laterales
  for (let lado of [-1.01, 1.01]) {
    push();
    translate(lado, -(r + 0.40), -0.3);
    fill(18, 88, 168);
    box(0.03, 0.24, 2.8);
    translate(0, -0.14, 0);
    fill(45, 175, 65);
    box(0.04, 0.08, 2.2);
    pop();

    // Gato estabilizador desplegado
    push();
    translate(lado * 1.12, -(r + 0.05), 0.6);
    fill(248, 202, 12);
    box(0.18, 0.65, 0.18);
    translate(0, 0.36, 0);
    fill(35, 38, 44);
    box(0.32, 0.08, 0.32);
    pop();
  }

  // Cabina delantera del operador
  push();
  translate(-0.52, -(r + 1.05), 1.35);
  fill(238, 240, 244);
  box(0.86, 0.72, 1.15);
  translate(0, -0.08, 0.58);
  fill(28, 34, 44);
  box(0.74, 0.42, 0.05);
  pop();

  // Parachoques frontal amarillo
  push();
  translate(0, -(r + 0.22), 2.04);
  fill(248, 202, 12);
  box(2.06, 0.36, 0.16);
  pop();

  // Largueros laterales y pasamanos alineados (+32.6° paralelos a los peldaños)
  push();
  translate(0.18, -(r + 1.69), -0.02);
  rotateX(32.6);
  for (let sx of [-0.62, 0.62]) {
    push();
    translate(sx, 0, 0);
    fill(195, 202, 210);
    box(0.10, 0.30, 3.65);
    // Pasamanos superior e intermedio
    translate(0, -0.76, 0);
    fill(248, 202, 12);
    box(0.06, 0.06, 3.65);
    translate(0, 0.36, 0);
    box(0.04, 0.04, 3.65);
    pop();
  }
  pop();

  // 11 Peldaños horizontales reales con huella antideslizante
  for (let i = 0; i < 11; i++) {
    let t = i / 10;
    let py = -(r + 0.72 + t * 1.95);
    let pz = -1.55 + t * 3.05;
    push();
    translate(0.18, py, pz);
    fill(215, 220, 228);
    box(1.14, 0.08, 0.30);
    translate(0, -0.045, 0.11);
    fill(248, 202, 12);
    box(1.14, 0.02, 0.06);
    pop();
  }

  // Plataforma superior de acople al avión con fuelle protector
  push();
  translate(0.18, -(r + 2.72), 1.85);
  fill(225, 230, 236);
  box(1.38, 0.14, 0.95);
  for (let sx of [-0.66, 0.66]) {
    push();
    translate(sx, -0.45, 0);
    fill(248, 202, 12);
    box(0.06, 0.85, 0.90);
    pop();
  }
  // Fuelle de goma frontal contra el fuselaje
  translate(0, -0.45, 0.50);
  fill(32, 35, 40);
  box(1.36, 0.88, 0.12);
  pop();
  pop();
}

// UNIDAD 4: CARRETA / PLANTA GPU TALMA
function dibujarGPUTalma(eq, activo) {
  push();
  translate(eq.x, 0, eq.z);
  rotateY(eq.angulo);
  registrarProyeccion2D(eq, -1.1);

  if (activo) {
    push();
    noFill();
    stroke(38, 255, 89);
    strokeWeight(1.5);
    translate(0, -1.15, 0.35);
    box(2.3, 2.3, 4.3);
    pop();
  }

  noStroke();
  const r = 0.35;
  dibujarRuedasGSE(1.75, 2.6, r);

  // Chasis base y parachoques amarillo
  push();
  translate(0, -(r + 0.14), 0);
  fill(45, 48, 55);
  box(1.78, 0.24, 2.75);
  translate(0, 0, 1.40);
  fill(248, 202, 12);
  box(1.82, 0.28, 0.14);
  pop();

  // Lanza de tiro triangular delantera con argolla de enganche
  push();
  for (let lado of [-1, 1]) {
    push();
    translate(lado * 0.36, -(r + 0.16), 1.95);
    rotateY(lado * -20);
    fill(248, 202, 12);
    box(0.08, 0.08, 1.15);
    pop();
  }
  translate(0, -(r + 0.16), 2.52);
  rotateX(90);
  fill(248, 202, 12);
  torus(0.13, 0.035, 14, 12);
  pop();

  // Carrocería del generador 400Hz
  push();
  translate(0, -(r + 0.78), -0.05);
  fill(238, 240, 244);
  box(1.68, 1.08, 2.55);
  pop();

  // Librea TALMA y rejillas de ventilación laterales
  for (let lado of [-0.85, 0.85]) {
    push();
    translate(lado, -(r + 0.56), -0.05);
    fill(18, 88, 168);
    box(0.03, 0.22, 2.35);
    translate(0, -0.13, 0);
    fill(45, 175, 65);
    box(0.04, 0.08, 1.95);
    pop();

    // Rejillas de radiador
    for (let rz = -0.75; rz <= 0.65; rz += 0.28) {
      push();
      translate(lado, -(r + 0.96), rz);
      fill(36, 40, 46);
      box(0.03, 0.36, 0.18);
      pop();
    }
  }

  // Panel de control digital trasero
  push();
  translate(0, -(r + 0.82), -1.34);
  fill(28, 32, 38);
  box(0.95, 0.58, 0.05);
  translate(-0.22, 0.08, -0.02);
  fill(40, 220, 95);
  box(0.32, 0.18, 0.02);
  pop();

  // Soporte enrollador lateral con cable de potencia 400Hz
  push();
  translate(0.92, -(r + 0.68), 0.75);
  rotateZ(90);
  fill(248, 202, 12);
  cylinder(0.24, 0.18, 16, 1);
  fill(24, 26, 30);
  torus(0.22, 0.06, 14, 12);
  pop();

  // Escape vertical y baliza ámbar superior
  push();
  translate(-0.55, -(r + 1.52), -0.85);
  fill(70, 75, 82);
  cylinder(0.06, 0.45, 12, 1);
  pop();

  push();
  translate(0.55, -(r + 1.44), 0.85);
  fill(248, 202, 12);
  cylinder(0.04, 0.24, 10, 1);
  translate(0, -0.15, 0);
  fill(255, 145, 0);
  sphere(0.10);
  pop();
  pop();
}

// ACTUALIZACIÓN DE INTERFAZ Y HUD
function actualizarHUD() {
  let el = document.getElementById('hud');
  if (!el) return;
  let eq = equipos[eqActivo];
  let invasion = equipos.some(e => e.enERA);
  let estadoERA = invasion ? '<span class="alerta-roja">INTRUSIÓN DETECTADA (ERA)</span>' : '<span class="alerta-verde">PERÍMETRO DESPEJADO</span>';
  el.innerHTML = `<div><strong>SIMULADOR AERORAMP 3D</strong></div>` +
                 `<div>Estado ERA: ${estadoERA}</div>` +
                 `<div>Equipo Activo: [${eq.id}] ${eq.nombre}</div>`;
}

function actualizarInspector() {
  let el = document.getElementById('panel-inspector');
  if (!el) return;
  let eq = equipos[eqActivo];
  el.innerHTML = `<div class="titulo-panel">INSPECTOR TÉCNICO</div>` +
                 `<div><span class="etiqueta">Unidad:</span> ${eq.nombre}</div>` +
                 `<div><span class="etiqueta">Tipo:</span> ${eq.tipo}</div>` +
                 `<div><span class="etiqueta">Energía:</span> ${eq.energia}</div>` +
                 `<div><span class="etiqueta">Operador:</span> ${eq.operador}</div>` +
                 `<div><span class="etiqueta">Posición (X, Z):</span> ${eq.x.toFixed(2)}, ${eq.z.toFixed(2)}</div>` +
                 `<div><span class="etiqueta">Orientación:</span> ${eq.angulo.toFixed(1)}°</div>`;
}