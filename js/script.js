var MODULES_DATA = [
    { 
        id: 1, title: 'HTML и структура', desc: 'Основы разметки', 
        lessons: [
            { 
                id: 1, 
                title: 'Структура HTML-документа', 
                desc: 'Разберём основу HTML-документа.', 
                time: '20 минут', 
                video: 'monkey.mp4', 
                videoNote: 'Локальное видео', 
                theory: '<iframe src="html_lecture.pdf" style="width: 100%; height: 600px; border: 1px solid var(--border); border-radius: 8px;"></iframe>', 
                task: 'Создайте файл index.html.' 
            }
        ]
    },
    { 
        id: 2, title: 'Основы JS', desc: 'Переменные и типы', 
        lessons: [
            { 
                id: 1, 
                title: 'Введение в JavaScript', 
                desc: 'Что такое JS.', 
                time: '30 минут', 
                video: 'video2.mp4', 
                videoNote: 'Видео к занятию', 
                theory: '<iframe src="js_lecture.pdf" style="width: 100%; height: 600px; border: 1px solid var(--border); border-radius: 8px;"></iframe>', 
                task: 'Объявите переменную age.' 
            }
        ]
    },
    { 
        id: 3, title: 'Публикация', desc: 'Хостинг и домены', 
        lessons: [
            { 
                id: 1, 
                title: 'DNS и Хостинг', 
                desc: 'Как работает интернет.', 
                time: '25 минут', 
                video: '', 
                videoNote: '', 
                theory: '<iframe src="lecture_hosting.pdf" style="width: 100%; height: 600px; border: 1px solid var(--border); border-radius: 8px;"></iframe>', 
                task: 'Загрузите проект на GitHub Pages.' 
            }
        ]
    },
    { 
        id: 4, title: 'API и Fetch', desc: 'Данные с сервера', 
        lessons: [
            { 
                id: 1, 
                title: 'JSON и Fetch', 
                desc: 'Формат обмена данными.', 
                time: '30 минут', 
                video: '', 
                videoNote: '', 
                theory: '<iframe src="fetch_lecture.pdf" style="width: 100%; height: 600px; border: 1px solid var(--border); border-radius: 8px;"></iframe>', 
                task: 'Создайте JSON-файл.' 
            }
        ]
    }
];

var state = { activeModuleId: 1, activeLessonId: 1, activeTab: 'video', completed: JSON.parse(localStorage.getItem('anzik_done')) || {} };

function saveData() { localStorage.setItem('anzik_done', JSON.stringify(state.completed)); }

function renderSidebar() {
    var container = document.getElementById('moduleList');
    var html = '';
    MODULES_DATA.forEach(function(m) {
        var isActive = state.activeModuleId === m.id;
        var lessonsHtml = '';
        m.lessons.forEach(function(l) {
            var isLessonActive = isActive && state.activeLessonId === l.id;
            lessonsHtml += '<button class="lesson-btn ' + (isLessonActive ? 'active' : '') + '" onclick="selectLesson(' + m.id + ', ' + l.id + ')">Занятие ' + l.id + ' · ' + l.title + '</button>';
        });
        html += '<div class="module-group ' + (isActive ? 'active' : '') + '"><div class="module-header" onclick="selectModule(' + m.id + ')"><div class="m-num">' + String(m.id).padStart(2, '0') + '</div><div class="m-info"><div class="m-title">' + m.title + '</div><div class="m-desc">' + m.desc + '</div></div></div><div class="module-lessons">' + lessonsHtml + '</div></div>';
    });
    container.innerHTML = html;
}

function renderContent() {
    var module = MODULES_DATA.find(function(m) { return m.id === state.activeModuleId; });
    if (!module) return;
    var lesson = module.lessons.find(function(l) { return l.id === state.activeLessonId; });
    if (!lesson) return;

    var isTheoryDone = state.completed[module.id + '-' + lesson.id + '-theory'];
    var isPracticeDone = state.completed[module.id + '-' + lesson.id + '-practice'];
    var html = '';

    html += '<div class="content-header"><div class="badges"><span class="badge cyan">МОДУЛЬ ' + module.id + '</span><span class="badge amber">' + lesson.time + '</span></div><h2>' + lesson.title + '</h2><p>' + lesson.desc + '</p></div>';
    html += '<div class="tabs"><div class="tab ' + (state.activeTab === 'theory' ? 'active' : '') + '" onclick="switchTab(\'theory\')">📄 Лекция</div><div class="tab ' + (state.activeTab === 'video' ? 'active' : '') + '" onclick="switchTab(\'video\')">▶ Видео</div><div class="tab ' + (state.activeTab === 'practice' ? 'active' : '') + '" onclick="switchTab(\'practice\')">🛠 Практика</div></div>';
    
    // Видео
    html += '<div class="tab-content ' + (state.activeTab === 'video' ? 'active' : '') + '">';
    if (lesson.video) {
        if (lesson.video.startsWith('http')) html += '<div class="video-wrapper"><iframe src="' + lesson.video + '" allowfullscreen></iframe></div>';
        else html += '<div class="video-wrapper"><video controls><source src="' + lesson.video + '" type="video/mp4"></video></div>';
    } else {
        html += '<div class="empty-state" style="min-height:200px; border:1px dashed var(--border); border-radius:10px;">Видео для этого занятия еще не добавлено</div>';
    }
    html += '<div class="video-note">' + (lesson.videoNote || '') + '</div></div>';

        // Лекция
    html += '<div class="tab-content ' + (state.activeTab === 'theory' ? 'active' : '') + '">';
    html += '<div class="lesson-text" id="current-theory">' + lesson.theory + '</div>';
    html += '<div style="margin-top: 24px; display: flex; gap: 12px; flex-wrap: wrap;">';
    
    // Кнопка "Прочитано"
    html += '<button class="btn-check ' + (isTheoryDone ? 'done' : '') + '" onclick="markDone(\'' + module.id + '-' + lesson.id + '-theory\')">' + (isTheoryDone ? '✓ Прочитано' : 'Отметить прочитанным') + '</button>';
    
    // Кнопка "Скачать лекцию" (жестко привязана к файлу в lesson.theory)
    if (lesson.theory && lesson.theory.includes('<iframe')) {
        var match = lesson.theory.match(/src="([^"]+)"/);
        if (match && match[1]) {
            html += '<a class="btn-check" href="' + match[1] + '" download="' + match[1] + '" style="border-color: var(--cyan); color: var(--cyan); text-decoration: none;">📥 Скачать ' + match[1] + '</a>';
        }
    }
    
    html += '</div></div>';

    // Практика
    html += '<div class="tab-content ' + (state.activeTab === 'practice' ? 'active' : '') + '">';
    html += '<div class="task-box"><h3>Практическое задание</h3><p>' + lesson.task + '</p>';
    html += '<button class="btn-check ' + (isPracticeDone ? 'done' : '') + '" onclick="markDone(\'' + module.id + '-' + lesson.id + '-practice\')">' + (isPracticeDone ? '✓ Выполнено' : 'Отметить выполненным') + '</button></div></div>';

    document.getElementById('moduleContent').innerHTML = html;
}

function updateStats() {
    var tL = 0, dL = 0, tP = 0, dP = 0, gridHtml = '', maxActions = 1;
    MODULES_DATA.forEach(function(m) { if (m.lessons.length * 2 > maxActions) maxActions = m.lessons.length * 2; });
    var labelsHtml = '', svgPathsHtml = '', svgDotsHtml = '', pointsArray = [];

    MODULES_DATA.forEach(function(m) {
        var mL = m.lessons.length, mP = m.lessons.length, mdL = 0, mdP = 0;
        m.lessons.forEach(function(l) {
            if (state.completed[m.id + '-' + l.id + '-theory']) mdL++;
            if (state.completed[m.id + '-' + l.id + '-practice']) mdP++;
        });
        tL += mL; dL += mdL; tP += mP; dP += mdP;
        var mTotal = mL + mP, mDone = mdL + mdP;
        var pct = mTotal === 0 ? 0 : Math.round((mDone / mTotal) * 100);
        gridHtml += '<div class="stat-card"><h4>' + m.title + '</h4><div class="big-val">' + pct + '%</div><div class="sub">Лекций: ' + mdL + '/' + mL + ' · Практик: ' + mdP + '/' + mP + '</div><div class="progress-bar"><i style="width:' + pct + '%"></i></div></div>';
        pointsArray.push({ title: m.title, val: mdL + mdP });
    });

    var stepX = 800 / (pointsArray.length - 1);
    pointsArray.forEach(function(p, index) {
        var x = index * stepX;
        var y = 200 - ((p.val / maxActions) * 200); 
        labelsHtml += '<div class="line-chart-label">' + p.title + '</div>';
        svgDotsHtml += '<circle cx="' + x + '" cy="' + y + '" r="5" fill="var(--cyan)" stroke="var(--surface)" stroke-width="2" />';
        svgDotsHtml += '<text x="' + x + '" y="' + (y - 15) + '" fill="var(--cyan)" font-size="12" font-family="monospace" text-anchor="middle">' + p.val + '</text>';
        if (index === 0) svgPathsHtml = '<path d="M ' + x + ' ' + y;
        else svgPathsHtml += ' L ' + x + ' ' + y;
    });
    svgPathsHtml += '" fill="none" stroke="var(--cyan)" stroke-width="3" />';
    
    document.getElementById('progressGrid').innerHTML = gridHtml;
    document.getElementById('chartPathGroup').innerHTML = svgPathsHtml;
    document.getElementById('chartDotsGroup').innerHTML = svgDotsHtml;
    document.getElementById('lineChartLabels').innerHTML = labelsHtml;
    document.getElementById('chartTotalText').textContent = (dL + dP) + ' из ' + (tL + tP);
    document.getElementById('yAxisMax').textContent = maxActions;
    document.getElementById('yAxisMid').textContent = Math.round(maxActions / 2);
        // Обновление блока Итоги
    var practicePct = tP === 0 ? 0 : Math.round((dP / tP) * 100);
    var theoryPct = tL === 0 ? 0 : Math.round((dL / tL) * 100);
    
    if(document.getElementById('summaryPracticePct')) {
        document.getElementById('summaryPracticePct').textContent = practicePct + '%';
        document.getElementById('summaryPracticeBar').style.width = practicePct + '%';
        document.getElementById('summaryLearnedVal').textContent = dL + ' из ' + tL;
        document.getElementById('summaryTheoryBar').style.width = theoryPct + '%';
        
        if (dL === 0) document.getElementById('summaryLearnedDesc').textContent = 'Вы пока не прочитали ни одной лекции. Самое время начать!';
        else if (dL === tL) document.getElementById('summaryLearnedDesc').textContent = 'Поздравляем! Вы прочитали все лекции курса.';
        else document.getElementById('summaryLearnedDesc').textContent = 'Отличный прогресс! Продолжайте в том же духе.';
    }
}

function selectModule(id) {
    if (state.activeModuleId === id) return;
    state.activeModuleId = id;
    state.activeLessonId = MODULES_DATA.find(function(m) { return m.id === id; }).lessons[0].id;
    state.activeTab = 'video';
    renderSidebar(); renderContent();
}

function selectLesson(mId, lId) {
    state.activeModuleId = mId; state.activeLessonId = lId; state.activeTab = 'video';
    renderSidebar(); renderContent();
}

function switchTab(tab) { state.activeTab = tab; renderContent(); }
function markDone(key) { state.completed[key] = !state.completed[key]; saveData(); renderContent(); updateStats(); }

document.addEventListener('DOMContentLoaded', function() {
    renderSidebar(); renderContent(); updateStats();
});