# 🎯 Aim Trainer — Web Edition

Mini juego web estilo **Aim Lab**, hecho con **HTML, CSS y Node.js**, donde tenés que clickear círculos en movimiento para mejorar tu puntería 🖱️  

---

## 🚀 Cómo ejecutar

```bash
npm install
npm run dev
# abrir http://localhost:3000
```

---

## 🕹️ Mecánica del juego

- Los círculos aparecen en posiciones aleatorias y **se mueven lentamente** en distintas direcciones.
- Clickear dentro del círculo = +1 punto ✅  
- Click fuera del círculo = fallo ❌ (baja la precisión)
- Cada ronda dura **30 segundos**.
- Al finalizar, podés guardar tu puntaje en el **Leaderboard local**.

---

## ⚙️ Stack

- **Frontend:** HTML5 Canvas + CSS + JS Vanilla  
- **Backend:** Node.js (Express)  
- **Persistencia:** JSON local (`data/leaderboard.json`)

---

## 📦 Estructura del proyecto

```
aim-web/
├─ public/
│  ├─ index.html
│  ├─ style.css
│  └─ main.js
├─ data/
│  └─ leaderboard.json
├─ server.js
├─ package.json
└─ .gitignore
```

---

## 🧩 Futuras mejoras

- [ ] Efectos visuales y de sonido al acertar o fallar  
- [ ] Dificultad progresiva (círculos más rápidos)  
- [ ] Leaderboard online (SQLite o Supabase)  
- [ ] Modos de entrenamiento (reflejos, precisión, velocidad)

---

## 🧠 Autor

**Ramiro Taverna**  
Proyecto académico / práctico para afinar puntería y experimentar con Node.js + Canvas.  
📍 GitHub: [@RamiroTaverna](https://github.com/RamiroTaverna)

---

## 📄 Licencia
MIT
