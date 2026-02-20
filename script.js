(function() {
            // --- core state ---
            let assignments = [];

            // --- DOM elements ---
            const assignmentInput = document.getElementById('assignmentInput');
            const dateInput = document.getElementById('dateInput');
            const addBtn = document.getElementById('addBtn');
            const deadlineContainer = document.getElementById('deadlineList');
            const totalSpan = document.getElementById('totalAssignments');
            const nextMsg = document.getElementById('nextDeadlineMsg');

            // --- helper: two-digit padding ---
            const pad = (n) => (n < 10 ? '0' + n : n);

            // --- format as local date string (without seconds) ---
            const formatDateLocal = (date) => {
                const y = date.getFullYear();
                const m = pad(date.getMonth() + 1);
                const d = pad(date.getDate());
                const hh = pad(date.getHours());
                const mm = pad(date.getMinutes());
                return `${y}-${m}-${d} ${hh}:${mm}`;
            };

            // --- generate countdown string + urgency class ---
            const getCountdownData = (dueDate) => {
                const now = new Date();
                const diffMs = dueDate - now;          // can be negative (overdue)
                const diffSec = Math.floor(diffMs / 1000);
                const absSec = Math.abs(diffSec);

                const days = Math.floor(absSec / 86400);
                const hours = Math.floor((absSec % 86400) / 3600);
                const minutes = Math.floor((absSec % 3600) / 60);
                const seconds = absSec % 60;

                let countdownString;
                let cssClass = '';

                if (diffSec <= 0) {      // overdue or now
                    if (days > 0 || hours > 0 || minutes > 0 || seconds >= 0) {
                        countdownString = `OVERDUE ${days}d ${hours}h ${minutes}m ${seconds}s`;
                    } else {
                        countdownString = `OVERDUE 0s`;  // fallback
                    }
                    cssClass = 'urgent';
                } else {
                    // still time left
                    countdownString = `${days}d ${hours}h ${minutes}m ${seconds}s`;
                    // urgency classes:
                    if (days === 0 && hours < 3) {
                        cssClass = 'urgent';      // less than 3 hours → red
                    } else if (days === 0 && hours < 24) {
                        cssClass = 'warning';      // less than a day → orange/warning
                    } else {
                        cssClass = 'healthy';       // >1 day → green
                    }
                }

                return { text: countdownString, class: cssClass };
            };

            // --- render all assignments to DOM ---
            const renderList = () => {
                if (assignments.length === 0) {
                    deadlineContainer.innerHTML = `<div class="empty-message">✏️ No assignments yet. Add one using the panel above.</div>`;
                    totalSpan.innerText = '0';
                    nextMsg.innerText = '—';
                    return;
                }

                // sort by due date (closest first) – for better overview
                const sorted = [...assignments].sort((a, b) => a.due - b.due);

                let html = '';
                for (let as of sorted) {
                    const dueDate = new Date(as.due);
                    const { text: countdownText, class: urgencyClass } = getCountdownData(dueDate);
                    const localDate = formatDateLocal(dueDate);

                    html += `
                        <div class="deadline-row" data-id="${as.id}">
                            <div class="assignment-title">${escapeHtml(as.name)}</div>
                            <div class="date-badge">${escapeHtml(localDate)}</div>
                            <div class="countdown ${urgencyClass}">${escapeHtml(countdownText)}</div>
                            <div class="status-indicator">${urgencyClass === 'urgent' ? '🔴 overdue/urgent' : (urgencyClass === 'warning' ? '🟡 soon' : '🟢 ok')}</div>
                            <button class="delete-btn" data-id="${as.id}" title="delete assignment">✕</button>
                        </div>
                    `;
                }

                deadlineContainer.innerHTML = html;

                // update total counter
                totalSpan.innerText = assignments.length;

                // next deadline (closest future, if any)
                const now = new Date();
                const future = sorted.filter(a => a.due > now);
                if (future.length > 0) {
                    const next = future[0];
                    const minLeft = Math.ceil((next.due - now) / (1000 * 60));
                    nextMsg.innerText = `⏳ next: "${next.name}" in ${minLeft} min`;
                } else {
                    // maybe overdue, but show the closest anyway (even if overdue)
                    if (sorted.length > 0) {
                        const closest = sorted[0];
                        const diff = closest.due - now;
                        if (diff <= 0) {
                            nextMsg.innerText = `⚠️ overdue: "${closest.name}"`;
                        } else {
                            // should not happen because we filtered, but fallback
                            nextMsg.innerText = `next: "${closest.name}"`;
                        }
                    } else {
                        nextMsg.innerText = '—';
                    }
                }
            };

            // tiny escape helper
            function escapeHtml(unsafe) {
                return unsafe.replace(/[&<>"]/g, function(m) {
                    if(m === '&') return '&amp;'; if(m === '<') return '&lt;'; if(m === '>') return '&gt;'; if(m === '"') return '&quot;';
                    return m;
                });
            }

            // --- add new assignment ---
            const addAssignment = () => {
                const title = assignmentInput.value.trim();
                const dateStr = dateInput.value;

                if (!title) {
                    alert('Please enter an assignment name.');
                    return;
                }
                if (!dateStr) {
                    alert('Select a due date & time.');
                    return;
                }

                // parse as local date (datetime-local returns YYYY-MM-DDTHH:mm)
                const dueDate = new Date(dateStr + ':00');  // add seconds to make ISO-like but treat as local
                if (isNaN(dueDate.getTime())) {
                    alert('Invalid date. Pick a valid datetime.');
                    return;
                }

                // optional: warn if due date is more than 5 years in past (likely mistake)
                const now = new Date();
                if (dueDate < new Date(now.getFullYear() - 1, 0, 1)) {
                    if (!confirm('This due date seems far in the past. Still add?')) return;
                }

                const newAssignment = {
                    id: Date.now() + Math.random().toString(36).substring(2, 6),
                    name: title,
                    due: dueDate.getTime()   // store timestamp
                };

                assignments.push(newAssignment);
                assignmentInput.value = '';      // clear fields
                dateInput.value = '';
                renderList();
            };

            // --- delete assignment (event delegation) ---
            const handleDelete = (e) => {
                const target = e.target;
                if (target.classList.contains('delete-btn')) {
                    const id = target.getAttribute('data-id');
                    assignments = assignments.filter(a => a.id !== id);
                    renderList();
                }
            };

            // --- countdown updater (every second) ---
            let interval = null;
            const startCountdownUpdater = () => {
                if (interval) clearInterval(interval);
                interval = setInterval(() => {
                    renderList();   // re-render with fresh timers
                }, 1000);
            };

            // --- initialise with three sample assignments (to show visual power) ---
            const initSamples = () => {
                const now = new Date();
                const sample1 = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000); // +2 days
                sample1.setHours(15, 0, 0, 0); // 15:00

                const sample2 = new Date(now.getTime() + 5 * 60 * 60 * 1000); // +5 hours
                const sample3 = new Date(now.getTime() - 1 * 60 * 60 * 1000); // 1 hour overdue

                assignments.push({
                    id: 'sample1-' + Date.now(),
                    name: '📐 Calculus problem set',
                    due: sample1.getTime()
                });
                assignments.push({
                    id: 'sample2-' + Date.now(),
                    name: '📝 Literature review',
                    due: sample2.getTime()
                });
                assignments.push({
                    id: 'sample3-' + Date.now(),
                    name: '🧪 Lab report (overdue)',
                    due: sample3.getTime()
                });
                renderList();
            };

            // --- wire event listeners ---
            addBtn.addEventListener('click', addAssignment);
            deadlineContainer.addEventListener('click', handleDelete);

            // optional: allow enter key on input fields
            assignmentInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') addAssignment();
            });
            dateInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') addAssignment();
            });

            // set default datetime in input to current time + 2 days (handy)
            const setDefaultDate = () => {
                const now = new Date();
                now.setDate(now.getDate() + 2);
                now.setMinutes(0, 0, 0); // round to full hour
                const y = now.getFullYear();
                const m = pad(now.getMonth() + 1);
                const d = pad(now.getDate());
                const hh = pad(now.getHours());
                const mm = pad(now.getMinutes());
                dateInput.value = `${y}-${m}-${d}T${hh}:${mm}`;
            };
            setDefaultDate();

            // start live ticking
            startCountdownUpdater();

            // load samples (optional, can be commented if fresh start wanted)
            initSamples();

            // clean interval on page unload (good practice)
            window.addEventListener('beforeunload', () => {
                if (interval) clearInterval(interval);
            });
        })();