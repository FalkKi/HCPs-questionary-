Chart.register(ChartDataLabels);

document.addEventListener("DOMContentLoaded", () => {
  // === DOM элементы ===
  const form = document.getElementById("myForm");
  const storageKey = "allDoctorsByRep";
  const submitBtn = form.querySelector('button[type="submit"]');
  const warning = document.getElementById("warning");

  const repSelect = document.getElementById("repSelect");
  const addRepBtn = document.getElementById("addRepBtn");

  const showStatsBtn = document.getElementById("showStatsBtn");
  const statsModal = document.getElementById("statsModal");
  const statsInfo = document.getElementById("statsInfo");
  const chartsContainer = document.getElementById("chartsContainer");
  const closeStatsBtn = statsModal?.querySelector(".close");

  const cardsBtn = document.getElementById("cardsBtn");
  const cardsModal = document.getElementById("cardsModal");
  const cardsContainer = document.getElementById("cardsContainer");
  const closeCardsBtn = cardsModal?.querySelector(".close");

  const cardDetailModal = document.getElementById("cardDetailModal");
  const cardDetailContainer = document.getElementById("cardDetailContainer");
  const closeCardDetailBtn = cardDetailModal?.querySelector(".close");

  const globalStatsBtn = document.getElementById("globalStatsBtn");
  const globalStatsModal = document.getElementById("globalStatsModal");
  const globalStatsInfo = document.getElementById("globalStatsInfo");
  const globalStatsClose = globalStatsModal?.querySelector(".close");

  const quadrantBtn = document.getElementById("quadrantBtn");
  const quadrantModal = document.getElementById("quadrantModal");
  const quadrantContainer = document.getElementById("quadrantContainer");
  const quadrantClose = quadrantModal?.querySelector(".close");
  const targetingBtn = document.getElementById("targetingBtn");
  const targetingModal = document.getElementById("targetingModal");
  const targetingContainer = document.getElementById("targetingContainer");
  const targetingClose = targetingModal?.querySelector(".close");

  const binId = "68f6975143b1c97be9742f93";
  const apiKey = "$2b$10$mkcpKxGqOvxy8tKlv6DM3.3CLoyKT9f0to0Z6G8GUbSoZ25cRf5XC";
  const loader = document.querySelector(".loader-wrapper");

  async function getAllDoctorsdata() {
    loader.style.display = "flex"; // Показываем прелоадер
    try {
      const response = await fetch(
        `https://api.jsonbin.io/v3/b/${binId}/latest`,
        {
          method: "GET",
          headers: {
            "X-Master-Key": apiKey,
          },
        }
      );

      const result = await response.json();
      return result.record || {}; // ← возвращаем объект с данными
    } catch (err) {
      console.error("Ошибка при получении данных:", err);
      return {}; // ← возвращаем пустой объект при ошибке
    } finally {
      loader.style.display = "none";
    }
  }

  // === Настройка формы ===
  const checkboxGroups = [
    "sartan",
    "property",
    "switchSartan",
    "telmisartanFor",
    "telmisartanStop",
    "telmisartanBrand",
    "telmisartanWhy",
  ];
  const numberFields = [
    "patientsPerMonth",
    "agtCorrection",
    "telmisartanCount",
    "sideEffectSwitch",
  ];
  const requiredFields = ["fio", "specialty"];

  // === Вспомогательные функции ===
  const fixedReps = [
    "Чирик Алексей",
    "Маргарита Партас",
    "Мазан Олег",
    "Супранович Вячеслав",
    "Протосавицкий Андрей",
    "Стаеха Алеся",
    "Лесун Ирина",
    "Призидентова Елена",
    "Борисова Татьяна",
  ];

  function loadReps() {
    repSelect.innerHTML = "";
    fixedReps.forEach((rep) => {
      const opt = document.createElement("option");
      opt.value = rep;
      opt.textContent = rep;
      repSelect.appendChild(opt);
    });
  }

  async function getCurrentRepData() {
    console.log("kjk");
    loader.style.display = "flex"; // Показываем прелоадер
    const rep = repSelect.value;
    if (!rep) return [];
    try {
      const response = await fetch(
        `https://api.jsonbin.io/v3/b/${binId}/latest`,
        {
          method: "GET",
          headers: {
            "X-Master-Key": apiKey,
          },
        }
      );
      const result = await response.json();
      const allData = result.record || {};
      return allData[rep] || [];
    } catch (error) {
      console.error("Ошибка при получении данных:", error);
      return [];
    } finally {
      loader.style.display = "none";
    }
  }

  async function saveCurrentRepData(newData) {
    loader.style.display = "flex"; // Показываем прелоадер
    const rep = repSelect.value; // предполагаем, что это имя репетитора
    if (!rep) return;
    try {
      // Получаем текущие данные из bin
      const response = await fetch(
        `https://api.jsonbin.io/v3/b/${binId}/latest`,
        {
          method: "GET",
          headers: {
            "X-Master-Key": apiKey,
          },
        }
      );
      const result = await response.json();
      const allData = result.record || {};
      // Проверяем, есть ли такой репетитор
      if (!allData.hasOwnProperty(rep)) {
        console.warn(`Репетитор "${rep}" не найден в bin.`);
        return;
      }
      // Добавляем новое значение
      allData[rep].push(newData);
      // Обновляем bin
      const updateResponse = await fetch(
        `https://api.jsonbin.io/v3/b/${binId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "X-Master-Key": apiKey,
          },
          body: JSON.stringify(allData),
        }
      );
      const updateResult = await updateResponse.json();
      console.log("Данные успешно сохранены:", updateResult);
    } catch (error) {
      console.error("Ошибка при сохранении данных:", error);
    } finally {
      loader.style.display = "none";
    }
  }

  function checkFormFilled() {
    const allTextFilled = requiredFields.every(
      (name) => form.elements[name]?.value.trim() !== ""
    );
    const numberValid = numberFields.every(
      (name) => form.elements[name]?.value !== ""
    );
    const allCheckboxFilled = checkboxGroups.every(
      (group) =>
        form.querySelectorAll(`input[name="${group}"]:checked`).length > 0
    );
    const complete = allTextFilled && numberValid && allCheckboxFilled;
    submitBtn.disabled = !complete;
    warning.style.display = complete ? "none" : "block";
  }

  function getColor(idx) {
    const colorPalette = [
      "#4e79a7",
      "#f28e2b",
      "#e15759",
      "#76b7b2",
      "#59a14f",
      "#edc949",
      "#af7aa1",
      "#ff9da7",
      "#9c755f",
      "#bab0ab",
      "#86bcb6",
      "#5d9cec",
    ];
    return colorPalette[idx % colorPalette.length];
  }

  // === Загружаем фиксированный список медпредов ===
  loadReps();
  addRepBtn.style.display = "none"; // скрываем кнопку добавления

  repSelect.addEventListener("change", () => {
    form.reset();
    checkFormFilled();
  });

  form.addEventListener("input", checkFormFilled);
  form.addEventListener("change", checkFormFilled);

  // === Сохранение данных врача ===
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!repSelect.value) return alert("Выберите медпреда");

    const doctorData = {
      fio: form.elements["fio"].value.trim(),
      specialty: form.elements["specialty"].value.trim(),
    };

    checkboxGroups.forEach((group) => {
      doctorData[group] = Array.from(
        form.querySelectorAll(`input[name="${group}"]:checked`)
      ).map((cb) => cb.value);
    });

    numberFields.forEach((name) => {
      const val = form.elements[name].value;
      doctorData[name] = val !== "" ? Number(val) : 0;
    });

    saveCurrentRepData(doctorData);
    alert("✅ Данные врача сохранены!");
    form.reset();
    checkFormFilled();
  });

  targetingBtn.addEventListener("click", async () => {
    loader.style.display = "flex"; // Показываем прелоадер
    const allDoctors = await getCurrentRepData();
    if (allDoctors.length === 0) {
      targetingContainer.innerHTML = "<li>Нет данных для таргетирования</li>";
      targetingModal.style.display = "block";
      return;
    }
    const latestDoctorsMap = {};
    allDoctors.forEach((d) => {
      latestDoctorsMap[d.fio] = d;
    });
    const doctorsList = Object.values(latestDoctorsMap);

    const totalPot = doctorsList.reduce((sum, d) => sum + d.agtCorrection, 0);
    const totalLoy = doctorsList.reduce(
      (sum, d) => sum + d.telmisartanCount,
      0
    );

    doctorsList.forEach((d) => {
      d.okp = totalPot ? d.agtCorrection / totalPot : 0;
      d.okl = totalLoy ? d.telmisartanCount / totalLoy : 0;
      d.delta =
        totalPot - totalLoy !== 0
          ? (d.agtCorrection - d.telmisartanCount) / (totalPot - totalLoy)
          : 0;
      d.targetValue = d.okp + d.okl + d.delta;
    });

    doctorsList.sort((a, b) => b.targetValue - a.targetValue);

    const maxVal = doctorsList[0].targetValue;
    const minVal = doctorsList[doctorsList.length - 1].targetValue;

    targetingContainer.innerHTML = "";
    doctorsList.forEach((d, i) => {
      const li = document.createElement("li");

      let color, category;
      if (maxVal - minVal === 0) {
        color = "black";
        category = "";
      } else {
        const ratio = (d.targetValue - minVal) / (maxVal - minVal); // 0..1
        if (ratio > 0.66) {
          color = "green";
          category = "Категория А";
        } else if (ratio > 0.33) {
          color = "orange";
          category = "Категория Б";
        } else {
          color = "red";
          category = "Категория С";
        }
      }

      li.innerHTML = `<strong>${i + 1}. ${d.fio}</strong> – Потенциал: ${
        d.agtCorrection
      }, Лояльность: ${d.telmisartanCount}, Итог: ${d.targetValue.toFixed(
        3
      )} (${category})`;
      li.style.color = color;
      targetingContainer.appendChild(li);
    });

    targetingModal.style.display = "block";
  });

  // Закрытие модалки
  targetingClose?.addEventListener("click", () => {
    targetingModal.style.display = "none";
  });
  window.addEventListener("click", (e) => {
    if (e.target === targetingModal) targetingModal.style.display = "none";
  });

  // === Карточки врачей ===
  async function renderCards() {
    const allDoctors = await getCurrentRepData();
    cardsContainer.innerHTML = "";
    if (allDoctors.length === 0) {
      cardsContainer.innerHTML = "<p>Нет данных для отображения.</p>";
      return;
    }

    const doctorsMap = {};
    allDoctors.forEach((d) => {
      if (!doctorsMap[d.fio]) doctorsMap[d.fio] = [];
      doctorsMap[d.fio].push(d);
    });

    Object.keys(doctorsMap).forEach((fio) => {
      const records = doctorsMap[fio];
      const latest = records[records.length - 1];
      const percent =
        latest.agtCorrection > 0
          ? ((latest.telmisartanCount / latest.agtCorrection) * 100).toFixed(1)
          : 0;

      const card = document.createElement("div");
      card.className = "doctor-card";
      card.dataset.fio = fio;
      card.innerHTML = `
        <h3>${fio}</h3>
        <p>Специальность: ${latest.specialty}</p>
        <p>Потенциал (АГТ): ${latest.agtCorrection}</p>
        <p>Лояльность (Телсартан): ${latest.telmisartanCount}</p>
        <p>Текущий % лояльности: ${percent}%</p>
      `;
      cardsContainer.appendChild(card);
    });
  }

  cardsBtn.addEventListener("click", () => {
    renderCards();
    cardsModal.style.display = "block";
  });

  closeCardsBtn?.addEventListener("click", () => {
    cardsModal.style.display = "none";
  });
  window.addEventListener("click", (e) => {
    if (e.target === cardsModal) cardsModal.style.display = "none";
  });

  // === Детальная карточка с приростом ===
  cardsContainer.addEventListener("click", async (e) => {
    const allDoctors = await getCurrentRepData();
    const card = e.target.closest(".doctor-card");
    if (!card) return;
    const fio = card.dataset.fio;
    const records = allDoctors.filter((d) => d.fio === fio);
    cardDetailContainer.innerHTML = "";

    const latest = records[records.length - 1];
    const prev = records.length > 1 ? records[records.length - 2] : null;

    const currentPercent =
      latest.agtCorrection > 0
        ? (latest.telmisartanCount / latest.agtCorrection) * 100
        : 0;
    const prevPercent =
      prev && prev.agtCorrection > 0
        ? (prev.telmisartanCount / prev.agtCorrection) * 100
        : 0;
    const growth = prev ? (currentPercent - prevPercent).toFixed(1) : null;

    const fioEl = document.createElement("h3");
    fioEl.textContent = fio;
    cardDetailContainer.appendChild(fioEl);
    const specEl = document.createElement("p");
    specEl.textContent = `Специальность: ${latest.specialty}`;
    cardDetailContainer.appendChild(specEl);
    const potEl = document.createElement("p");
    potEl.textContent = `Потенциал (АГТ): ${latest.agtCorrection}`;
    cardDetailContainer.appendChild(potEl);
    const loyEl = document.createElement("p");
    loyEl.textContent = `Лояльность (Телсартан): ${latest.telmisartanCount}`;
    cardDetailContainer.appendChild(loyEl);

    const percEl = document.createElement("p");
    percEl.innerHTML = `Текущий % лояльности: ${currentPercent.toFixed(1)}%`;
    if (growth !== null) {
      const color = growth > 0 ? "green" : growth < 0 ? "red" : "black";
      percEl.innerHTML += ` (<span style="color:${color}">${
        growth > 0 ? "+" : ""
      }${growth}%</span>)`;
    }
    cardDetailContainer.appendChild(percEl);

    if (records.length > 1) {
      const canvas = document.createElement("canvas");
      cardDetailContainer.appendChild(canvas);
      const labels = records.map((r, i) => `Запись ${i + 1}`);
      const agtData = records.map((r) => r.agtCorrection);
      const telData = records.map((r) => r.telmisartanCount);

      new Chart(canvas, {
        type: "line",
        data: {
          labels,
          datasets: [
            {
              label: "Потенциал (АГТ)",
              data: agtData,
              borderColor: "#4e79a7",
              backgroundColor: "rgba(78,121,167,0.2)",
              fill: true,
              tension: 0.3,
            },
            {
              label: "Лояльность (Телсартан)",
              data: telData,
              borderColor: "#f28e2b",
              backgroundColor: "rgba(242,142,43,0.2)",
              fill: true,
              tension: 0.3,
            },
          ],
        },
        options: {
          responsive: true,
          plugins: {
            legend: { position: "bottom" },
            datalabels: { display: false },
          },
          scales: { y: { beginAtZero: true } },
        },
      });
    }

    cardDetailModal.style.display = "block";
  });

  closeCardDetailBtn?.addEventListener("click", () => {
    cardDetailModal.style.display = "none";
  });
  window.addEventListener("click", (e) => {
    if (e.target === cardDetailModal) cardDetailModal.style.display = "none";
  });

  // === Глобальная статистика ===
  globalStatsBtn.addEventListener("click", async () => {
    const allData = await getAllDoctorsdata();
    console.log(allData);

    const allDoctors = Array.isArray(allData)
      ? allData.flat()
      : Object.values(allData || {}).flat();

    // Получаем только последние записи каждого врача
    const latestDoctorsMap = {};
    allDoctors.forEach((d) => {
      latestDoctorsMap[d.fio] = d;
    });
    const doctorsList = Object.values(latestDoctorsMap);

    // Рассчёт средних значений
    const totalAgt = doctorsList.reduce(
      (sum, d) => sum + (isNaN(d.agtCorrection) ? 0 : d.agtCorrection),
      0
    );
    const totalTel = doctorsList.reduce(
      (sum, d) => sum + (isNaN(d.telmisartanCount) ? 0 : d.telmisartanCount),
      0
    );
    const avgAgt = doctorsList.length
      ? (totalAgt / doctorsList.length).toFixed(1)
      : 0;
    const avgTel = doctorsList.length
      ? (totalTel / doctorsList.length).toFixed(1)
      : 0;
    const percent = avgAgt ? ((avgTel / avgAgt) * 100).toFixed(1) : 0;

    // Вывод средних значений
    globalStatsInfo.innerHTML = `
      <p>Общий средний потенциал (АГТ): <strong>${avgAgt}</strong></p>
      <p>Общая средняя лояльность (Телсартан): <strong>${avgTel}</strong></p>
      <p>Процент лояльности: <strong>${percent}%</strong></p>
    `;

    // === Построение диаграмм ===
    const globalChartsContainer = document.getElementById(
      "globalChartsContainer"
    );
    globalChartsContainer.innerHTML = "";

    Object.keys(questions).forEach((key) => {
      const card = document.createElement("div");
      card.className = "chart-card";
      const title = document.createElement("h3");
      title.textContent = questions[key];
      card.appendChild(title);
      const canvas = document.createElement("canvas");
      card.appendChild(canvas);
      globalChartsContainer.appendChild(card);

      if (checkboxGroups.includes(key)) {
        const counts = {};
        doctorsList.forEach((d) => {
          const values = d[key] ?? [];
          (Array.isArray(values) ? values : [values]).forEach((v) => {
            counts[v] = (counts[v] || 0) + 1;
          });
        });
        const labels = Object.keys(counts);
        const data = Object.values(counts);
        const colors = labels.map((_, i) => getColor(i));

        new Chart(canvas, {
          type: "pie",
          data: {
            labels,
            datasets: [
              {
                data,
                backgroundColor: colors,
                borderColor: "#fff",
                borderWidth: 2,
              },
            ],
          },
          options: {
            responsive: true,
            plugins: {
              legend: { position: "bottom" },
              datalabels: {
                color: "#fff",
                font: { weight: "bold" },
                formatter: (value, context) => {
                  const sum = context.chart.data.datasets[0].data.reduce(
                    (a, b) => a + b,
                    0
                  );
                  return `${value} (${((value / sum) * 100).toFixed(1)}%)`;
                },
              },
            },
          },
          plugins: [ChartDataLabels],
        });
      } else if (numberFields.includes(key)) {
        const values = doctorsList
          .map((d) => Number(d[key]))
          .filter((v) => !isNaN(v));
        const sum = values.reduce((a, b) => a + b, 0);
        const mean = values.length ? (sum / values.length).toFixed(1) : 0;
        const min = values.length ? Math.min(...values) : 0;
        const max = values.length ? Math.max(...values) : 0;

        new Chart(canvas, {
          type: "bar",
          data: {
            labels: ["Мин", "Среднее", "Макс"],
            datasets: [
              {
                label: questions[key],
                data: [min, mean, max],
                backgroundColor: ["#f28e2b", "#4e79a7", "#e15759"],
              },
            ],
          },
          options: {
            responsive: true,
            plugins: {
              legend: { display: false },
              datalabels: {
                anchor: "end",
                align: "end",
                color: "#000",
                font: { weight: "bold" },
                formatter: (v) => v,
              },
            },
            scales: { y: { beginAtZero: true } },
          },
          plugins: [ChartDataLabels],
        });
      }
    });

    globalStatsModal.style.display = "block";
  });

  globalStatsClose?.addEventListener("click", () => {
    globalStatsModal.style.display = "none";
  });
  window.addEventListener("click", (e) => {
    if (e.target === globalStatsModal) globalStatsModal.style.display = "none";
  });

  // === Квадранты ===
  quadrantBtn.addEventListener("click", async () => {
    const allData = await getAllDoctorsdata();
    const allDoctors = Object.values(allData).flat();
    if (allDoctors.length === 0) {
      quadrantContainer.innerHTML = "<p>Нет данных для отображения.</p>";
      quadrantModal.style.display = "block";
      return;
    }

    // Берем только последнюю запись по каждому врачу
    const latestDoctors = {};
    allDoctors.forEach((d) => {
      latestDoctors[d.fio] = d;
    });
    const doctorsList = Object.values(latestDoctors);

    // Средние показатели
    const avgAgt =
      doctorsList.reduce((sum, d) => sum + d.agtCorrection, 0) /
      doctorsList.length;
    const avgLoyalty =
      doctorsList.reduce((sum, d) => sum + d.telmisartanCount, 0) /
      doctorsList.length;
    // Создаем квадранты
    const quadrants = { 1: [], 2: [], 3: [], 4: [] };

    doctorsList.forEach((d) => {
      const percent =
        d.agtCorrection > 0 ? (d.telmisartanCount / d.agtCorrection) * 100 : 0;
      if (d.agtCorrection >= avgAgt && d.telmisartanCount >= avgLoyalty)
        quadrants[1].push({ ...d, percent: percent.toFixed(1) });
      else if (d.agtCorrection >= avgAgt && d.telmisartanCount < avgLoyalty)
        quadrants[2].push({ ...d, percent: percent.toFixed(1) });
      else if (d.agtCorrection < avgAgt && d.telmisartanCount >= avgLoyalty)
        quadrants[3].push({ ...d, percent: percent.toFixed(1) });
      else quadrants[4].push({ ...d, percent: percent.toFixed(1) });
    });

    quadrantContainer.innerHTML = "";
    let totalCount = 0; // Для подсчета общего числа врачей
    for (let q = 1; q <= 4; q++) {
      const qDiv = document.createElement("div");
      const count = quadrants[q].length;
      totalCount += count;
      qDiv.innerHTML = `<h3>Квадрант ${q} (врачей: ${count}):</h3>`; // Показываем количество
      if (count === 0) {
        qDiv.innerHTML += "<p>Нет врачей</p>";
      } else {
        const list = document.createElement("ul");
        quadrants[q].forEach((d) => {
          const li = document.createElement("li");
          li.textContent = `${d.fio} (${d.specialty}) – Потенциал: ${d.agtCorrection}, Лояльность: ${d.telmisartanCount}, % лояльности: ${d.percent}%`;
          list.appendChild(li);
        });
        qDiv.appendChild(list);
      }
      quadrantContainer.appendChild(qDiv);
    }

    // Добавляем общий счетчик внизу модалки

    const totalDiv = document.createElement("div");

    totalDiv.style.marginTop = "15px";

    totalDiv.style.fontWeight = "bold";

    totalDiv.textContent = `Общее количество врачей: ${totalCount}`;

    quadrantContainer.appendChild(totalDiv);

    quadrantModal.style.display = "block";
  });

  quadrantClose?.addEventListener("click", () => {
    quadrantModal.style.display = "none";
  });
  window.addEventListener("click", (e) => {
    if (e.target === quadrantModal) quadrantModal.style.display = "none";
  });

  // === Статистика по вопросам ===
  const questions = {
    sartan:
      "1. Какой сартан чаще всего выбираете для пациентов с нестабильным АД?",
    property: "2. Какое свойство препарата наиболее важно",
    switchSartan: "3. С какого сартана чаще всего переводят",
    telmisartanFor: "4. Кому назначают Телмисартан",
    telmisartanStop: "5. Что останавливает от назначения Телмисартана",
    telmisartanBrand: "6. Какой Телмисартан назначают",
    telmisartanWhy: "7. Почему выбирают именно этот Телмисартан",
    patientsPerMonth: "8. Сколько первичных пациентов в месяц",
    agtCorrection: "9. Скольким пациентам нужна коррекция АГТ",
    telmisartanCount: "10. Скольким из них Телсартан?",
    sideEffectSwitch: "11. Сколько переводов из-за побочных эффектов",
  };

  showStatsBtn.addEventListener("click", async () => {
    const allDoctors = await getCurrentRepData();
    statsInfo.innerHTML = `На данный момент заполнено анкет: <strong>${allDoctors.length}</strong>`;
    chartsContainer.innerHTML = "";
    statsModal.style.display = "block";

    if (allDoctors.length === 0) {
      chartsContainer.innerHTML = "<p>Нет данных для отображения.</p>";
      return;
    }

    const latestDoctorsMap = {};
    allDoctors.forEach((d) => {
      latestDoctorsMap[d.fio] = d; // перезаписываем, оставляя последнюю запись
    });
    const latestDoctors = Object.values(latestDoctorsMap);
    // =================================================================

    Object.keys(questions).forEach((key) => {
      const card = document.createElement("div");
      card.className = "chart-card";
      const title = document.createElement("h3");
      title.textContent = questions[key];
      card.appendChild(title);
      const canvas = document.createElement("canvas");
      card.appendChild(canvas);
      chartsContainer.appendChild(card);

      if (checkboxGroups.includes(key)) {
        const counts = {};
        latestDoctors.forEach((d) => {
          const values = d[key] ?? [];
          (Array.isArray(values) ? values : [values]).forEach((v) => {
            counts[v] = (counts[v] || 0) + 1;
          });
        });
        const labels = Object.keys(counts);
        const data = Object.values(counts);
        const colors = labels.map((_, i) => getColor(i));

        new Chart(canvas, {
          type: "pie",
          data: {
            labels,
            datasets: [
              {
                data,
                backgroundColor: colors,
                borderColor: "#fff",
                borderWidth: 2,
              },
            ],
          },
          options: {
            responsive: true,
            plugins: {
              legend: { position: "bottom" },
              datalabels: {
                color: "#fff",
                font: { weight: "bold" },
                formatter: (value, context) => {
                  const sum = context.chart.data.datasets[0].data.reduce(
                    (a, b) => a + b,
                    0
                  );
                  return `${value} (${((value / sum) * 100).toFixed(1)}%)`;
                },
              },
            },
          },
          plugins: [ChartDataLabels],
        });
      } else if (numberFields.includes(key)) {
        const values = latestDoctors
          .map((d) => Number(d[key]))
          .filter((v) => !isNaN(v));
        const sum = values.reduce((a, b) => a + b, 0);
        const mean = values.length ? (sum / values.length).toFixed(1) : 0;
        const min = values.length ? Math.min(...values) : 0;
        const max = values.length ? Math.max(...values) : 0;

        new Chart(canvas, {
          type: "bar",
          data: {
            labels: ["Мин", "Среднее", "Макс"],
            datasets: [
              {
                label: questions[key],
                data: [min, mean, max],
                backgroundColor: ["#f28e2b", "#4e79a7", "#e15759"],
              },
            ],
          },
          options: {
            responsive: true,
            plugins: {
              legend: { display: false },
              datalabels: {
                anchor: "end",
                align: "end",
                color: "#000",
                font: { weight: "bold" },
                formatter: (v) => v,
              },
            },
            scales: { y: { beginAtZero: true } },
          },
          plugins: [ChartDataLabels],
        });
      }
    });
  });

  closeStatsBtn?.addEventListener("click", () => {
    statsModal.style.display = "none";
  });
  window.addEventListener("click", (e) => {
    if (e.target === statsModal) statsModal.style.display = "none";
  });
});
