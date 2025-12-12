// Variabel global untuk menyimpan tugas
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

// Fungsi untuk menyimpan ke localStorage
function saveToLocalStorage() {
    localStorage.setItem('todos', JSON.stringify(todos));
    updateStatistics();
}

// Fungsi untuk update statistik
function updateStatistics() {
    const totalTasks = todos.length;
    const doneTasks = todos.filter(todo => todo.completed).length;
    const pendingTasks = totalTasks - doneTasks;
    const highPriorityTasks = todos.filter(todo => todo.priority === 'high').length;
    
    document.getElementById('total-tasks').textContent = totalTasks;
    document.getElementById('done-tasks').textContent = doneTasks;
    document.getElementById('pending-tasks').textContent = pendingTasks;
    document.getElementById('high-tasks').textContent = highPriorityTasks;
    document.getElementById('task-count').textContent = `${totalTasks} tugas`;
}

// Fungsi untuk menambahkan tugas baru
function addTodo() {
    const input = document.getElementById('todo-input');
    const dateInput = document.getElementById('todo-date');
    const prioritySelect = document.getElementById('todo-priority');
    
    const task = input.value.trim();
    const dueDate = dateInput.value;
    const priority = prioritySelect.value;
    
    // Validasi: deskripsi tugas wajib diisi
    if (task === '') {
        showNotification('Silakan masukkan deskripsi tugas!', 'warning');
        input.focus();
        return;
    }
    
    // Validasi: tanggal wajib diisi
    if (dueDate === '') {
        showNotification('Silakan pilih tanggal jatuh tempo!', 'warning');
        dateInput.focus();
        return;
    }
    
    // Validasi: tanggal tidak boleh kurang dari hari ini
    const today = new Date().toISOString().split('T')[0];
    if (dueDate < today) {
        showNotification('Tanggal tidak boleh kurang dari hari ini!', 'warning');
        dateInput.focus();
        return;
    }
    
    const newTodo = {
        id: Date.now(),
        text: task,
        date: dueDate,
        priority: priority,
        completed: false,
        status: 'belum selesai',
        createdAt: new Date().toISOString(),
        completedAt: null
    };
    
    todos.push(newTodo);
    saveToLocalStorage();
    
    // Reset form
    input.value = '';
    dateInput.value = '';
    input.focus();
    
    // Tampilkan notifikasi
    showNotification('✅ Tugas berhasil ditambahkan!', 'success');
    
    // Render ulang daftar tugas dengan animasi
    renderTodosWithAnimation(newTodo.id);
}

// Fungsi untuk render tugas dengan animasi
function renderTodosWithAnimation(newTaskId = null) {
    const todoList = document.getElementById('todo-list');
    
    // Filter tugas berdasarkan pilihan
    let filteredTodos = [...todos];
    
    switch(currentFilter) {
        case 'pending':
            filteredTodos = todos.filter(todo => !todo.completed);
            break;
        case 'done':
            filteredTodos = todos.filter(todo => todo.completed);
            break;
        case 'high':
            filteredTodos = todos.filter(todo => todo.priority === 'high');
            break;
        case 'medium':
            filteredTodos = todos.filter(todo => todo.priority === 'medium');
            break;
        case 'low':
            filteredTodos = todos.filter(todo => todo.priority === 'low');
            break;
        default:
            filteredTodos = todos;
    }
    
    // Sortir: prioritas tinggi dulu, lalu tanggal terdekat
    filteredTodos.sort((a, b) => {
        // Urutkan berdasarkan status (belum selesai dulu)
        if (a.completed !== b.completed) {
            return a.completed ? 1 : -1;
        }
        
        // Urutkan berdasarkan prioritas
        const priorityOrder = { high: 1, medium: 2, low: 3 };
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        
        // Urutkan berdasarkan tanggal (yang lebih dekat dulu)
        if (a.date && b.date) {
            return new Date(a.date) - new Date(b.date);
        }
        
        return 0;
    });
    
    // Jika tidak ada tugas
    if (filteredTodos.length === 0) {
        let emptyMessage = '';
        let emptyDescription = '';
        
        switch(currentFilter) {
            case 'pending':
                emptyMessage = '🎉 Semua tugas sudah selesai!';
                emptyDescription = 'Tidak ada tugas yang belum diselesaikan';
                break;
            case 'done':
                emptyMessage = '📝 Belum ada tugas yang selesai';
                emptyDescription = 'Selesaikan beberapa tugas terlebih dahulu';
                break;
            case 'high':
                emptyMessage = '✅ Tidak ada tugas prioritas tinggi';
                emptyDescription = 'Semua tugas penting sudah ditangani';
                break;
            case 'medium':
                emptyMessage = '📊 Tidak ada tugas prioritas sedang';
                emptyDescription = 'Coba tambah tugas dengan prioritas sedang';
                break;
            case 'low':
                emptyMessage = '🌱 Tidak ada tugas prioritas rendah';
                emptyDescription = 'Fokus pada tugas penting terlebih dahulu';
                break;
            default:
                emptyMessage = '📋 Belum ada tugas';
                emptyDescription = 'Tambahkan tugas pertama Anda di atas!';
        }
        
        todoList.innerHTML = `
            <li class="text-center py-12 px-4 border-2 border-dashed border-gray-300 rounded-xl bg-gradient-to-br from-gray-50 to-white">
                <i class="fas fa-clipboard-list text-4xl text-gray-300 mb-4"></i>
                <p class="text-gray-600 text-lg font-medium mb-2">${emptyMessage}</p>
                <p class="text-gray-400 text-sm">${emptyDescription}</p>
            </li>
        `;
        return;
    }
    
    // Render semua tugas
    todoList.innerHTML = filteredTodos.map(todo => `
        <li id="task-${todo.id}" class="task-item ${todo.priority === 'high' ? 'priority-high' : todo.priority === 'medium' ? 'priority-medium' : 'priority-low'} ${todo.completed ? 'task-done' : ''} bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-all duration-300">
            <div class="flex items-start justify-between">
                <div class="flex items-start gap-3 flex-1">
                    <!-- Tombol Centang -->
                    <div class="mt-1">
                        <button onclick="toggleTodo(${todo.id})" class="custom-checkbox ${todo.completed ? 'checked' : ''} focus:outline-none" title="${todo.completed ? 'Tandai belum selesai' : 'Tandai selesai'}">
                            ${todo.completed ? '<i class="fas fa-check"></i>' : ''}
                        </button>
                    </div>
                    
                    <div class="flex-1">
                        <p class="task-text ${todo.completed ? 'text-gray-400' : 'text-gray-800'} font-medium text-base leading-relaxed">${todo.text}</p>
                        
                        <div class="flex flex-wrap items-center gap-3 mt-3">
                            <!-- Deadline Countdown -->
                            ${todo.date ? `
                                <span class="deadline-display flex items-center gap-1 px-2 py-1 rounded text-sm ${getDeadlineClass(todo.date)}">
                                    <i class="far fa-calendar text-xs"></i>
                                    ${formatDate(todo.date)}
                                    <span class="ml-1">(${calculateDaysLeft(todo.date)})</span>
                                </span>
                            ` : ''}
                            
                            <!-- Prioritas -->
                            <span class="priority-badge px-3 py-1 rounded-full text-xs font-medium ${getPriorityBadgeClass(todo.priority)}">
                                ${getPriorityIcon(todo.priority)} ${getPriorityText(todo.priority)}
                            </span>
                            
                            <!-- Status -->
                            <span class="status-badge ${todo.completed ? 'status-done' : 'status-pending'}">
                                ${todo.completed ? '<i class="fas fa-check mr-1"></i>Selesai' : '<i class="fas fa-clock mr-1"></i>Belum Selesai'}
                            </span>
                            
                            <!-- Tombol Selesai -->
                            <button onclick="markAsDone(${todo.id})" class="complete-btn ${todo.completed ? 'completed' : ''}">
                                ${todo.completed ? '<i class="fas fa-undo mr-1"></i>Belum Selesai' : '<i class="fas fa-check mr-1"></i>Tandai Selesai'}
                            </button>
                            
                            ${todo.completedAt ? `
                                <span class="text-green-600 text-xs flex items-center gap-1">
                                    <i class="fas fa-clock text-xs"></i>
                                    Selesai: ${formatRelativeTime(todo.completedAt)}
                                </span>
                            ` : ''}
                        </div>
                        
                        <!-- Progress Bar -->
                        <div class="progress-container mt-3">
                            <div class="flex items-center justify-between text-xs text-gray-500 mb-1">
                                <span>Progress:</span>
                                <span>${todo.completed ? '100%' : '0%'}</span>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-2">
                                <div class="progress-bar ${todo.completed ? 'progress-bar-done' : ''} h-2 rounded-full transition-all duration-500" 
                                     style="width: ${todo.completed ? '100' : '0'}%"></div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Tombol Aksi -->
                <div class="flex items-center gap-1 ml-3">
                    <button onclick="deleteTodo(${todo.id})" class="text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-50 transition-colors" title="Hapus tugas">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </li>
    `).join('');
    
    // Highlight tugas baru jika ada
    if (newTaskId) {
        const newTaskElement = document.getElementById(`task-${newTaskId}`);
        if (newTaskElement) {
            newTaskElement.classList.add('task-item-add', 'highlight-completed');
            setTimeout(() => {
                newTaskElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 100);
        }
    }
}

// Fungsi untuk toggle status tugas (dari checkbox)
function toggleTodo(id) {
    const todoIndex = todos.findIndex(todo => todo.id === id);
    if (todoIndex !== -1) {
        const todo = todos[todoIndex];
        const wasCompleted = todo.completed;
        
        // Toggle status
        todo.completed = !todo.completed;
        todo.status = todo.completed ? 'selesai' : 'belum selesai';
        todo.completedAt = todo.completed ? new Date().toISOString() : null;
        
        saveToLocalStorage();
        
        // Notifikasi
        if (todo.completed) {
            showNotification('✅ Tugas berhasil diselesaikan!', 'success');
        } else {
            showNotification('🔄 Tugas ditandai belum selesai', 'info');
        }
        
        // Update UI dengan animasi
        const taskElement = document.getElementById(`task-${id}`);
        if (taskElement) {
            // Tambahkan animasi centang
            const checkbox = taskElement.querySelector('.custom-checkbox');
            if (checkbox) {
                checkbox.classList.add('animate-check');
                setTimeout(() => {
                    checkbox.classList.remove('animate-check');
                }, 500);
            }
            
            // Update progress bar ke 100% jika selesai
            if (todo.completed) {
                const progressBar = taskElement.querySelector('.progress-bar');
                if (progressBar) {
                    progressBar.style.width = '100%';
                }
            }
            
            // Render ulang setelah delay kecil untuk efek visual
            setTimeout(() => {
                renderTodosWithAnimation();
            }, 300);
        }
    }
}

// Fungsi untuk menandai tugas sebagai selesai (dari tombol Selesai)
function markAsDone(id) {
    const todoIndex = todos.findIndex(todo => todo.id === id);
    if (todoIndex !== -1) {
        const todo = todos[todoIndex];
        
        // Toggle status
        todo.completed = !todo.completed;
        todo.status = todo.completed ? 'selesai' : 'belum selesai';
        todo.completedAt = todo.completed ? new Date().toISOString() : null;
        
        saveToLocalStorage();
        
        // Notifikasi
        if (todo.completed) {
            showNotification('✅ Tugas berhasil diselesaikan!', 'success');
        } else {
            showNotification('🔄 Tugas ditandai belum selesai', 'info');
        }
        
        // Update UI dengan animasi
        const taskElement = document.getElementById(`task-${id}`);
        if (taskElement) {
            // Update progress bar ke 100% jika selesai
            if (todo.completed) {
                const progressBar = taskElement.querySelector('.progress-bar');
                if (progressBar) {
                    progressBar.style.width = '100%';
                }
            }
            
            // Render ulang setelah delay kecil untuk efek visual
            setTimeout(() => {
                renderTodosWithAnimation();
            }, 300);
        }
    }
}

// Fungsi untuk menghapus tugas
function deleteTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    
    // Animasi penghapusan
    const taskElement = document.getElementById(`task-${id}`);
    if (taskElement) {
        taskElement.classList.remove('task-item');
        taskElement.classList.add('task-item-remove');
        
        setTimeout(() => {
            todos = todos.filter(todo => todo.id !== id);
            saveToLocalStorage();
            renderTodosWithAnimation();
            showNotification('🗑️ Tugas berhasil dihapus!', 'success');
        }, 300);
    }
}

// Fungsi untuk konfirmasi hapus semua
function confirmReset() {
    if (todos.length === 0) {
        showNotification('Tidak ada tugas untuk dihapus!', 'warning');
        return;
    }
    
    if (confirm(`Apakah Anda yakin ingin menghapus semua ${todos.length} tugas?\n\nTindakan ini tidak dapat dibatalkan.`)) {
        // Animasi penghapusan semua
        const todoList = document.getElementById('todo-list');
        const tasks = todoList.querySelectorAll('.task-item');
        
        tasks.forEach((task, index) => {
            setTimeout(() => {
                task.classList.remove('task-item');
                task.classList.add('task-item-remove');
            }, index * 50);
        });
        
        setTimeout(() => {
            todos = [];
            saveToLocalStorage();
            renderTodosWithAnimation();
            showNotification('🗑️ Semua tugas berhasil dihapus!', 'success');
        }, tasks.length * 50 + 300);
    }
}

// Fungsi untuk filter tugas
function filterTodos() {
    const filterSelect = document.getElementById('todo-filter');
    currentFilter = filterSelect.value;
    localStorage.setItem('todoFilter', currentFilter);
    renderTodosWithAnimation();
}

// Fungsi untuk menghitung sisa hari
function calculateDaysLeft(dateString) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const dueDate = new Date(dateString);
    dueDate.setHours(0, 0, 0, 0);
    
    const diffTime = dueDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Hari ini';
    if (diffDays === 1) return 'Besok';
    if (diffDays < 0) return `${Math.abs(diffDays)} hari terlambat`;
    return `${diffDays} hari lagi`;
}

// Fungsi untuk mendapatkan class deadline
function getDeadlineClass(dateString) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const dueDate = new Date(dateString);
    dueDate.setHours(0, 0, 0, 0);
    
    const diffTime = dueDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'deadline-overdue';
    if (diffDays === 0) return 'deadline-today';
    if (diffDays <= 3) return 'deadline-soon';
    return 'deadline-future';
}

// Fungsi untuk format tanggal
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    return date.toLocaleDateString('id-ID', options);
}

// Fungsi untuk format waktu relatif
function formatRelativeTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 60) {
        return `${diffMins} menit yang lalu`;
    } else if (diffHours < 24) {
        return `${diffHours} jam yang lalu`;
    } else if (diffDays === 1) {
        return 'kemarin';
    } else if (diffDays < 7) {
        return `${diffDays} hari yang lalu`;
    } else {
        return formatDate(dateString);
    }
}

// Fungsi untuk mendapatkan teks prioritas
function getPriorityText(priority) {
    const priorityMap = {
        'high': 'Tinggi',
        'medium': 'Sedang',
        'low': 'Rendah'
    };
    return priorityMap[priority] || 'Sedang';
}

// Fungsi untuk mendapatkan icon prioritas
function getPriorityIcon(priority) {
    const iconMap = {
        'high': '🔴',
        'medium': '🟡',
        'low': '🟢'
    };
    return iconMap[priority] || '🟡';
}

// Fungsi untuk mendapatkan class badge prioritas
function getPriorityBadgeClass(priority) {
    const classMap = {
        'high': 'bg-red-100 text-red-800',
        'medium': 'bg-yellow-100 text-yellow-800',
        'low': 'bg-green-100 text-green-800'
    };
    return classMap[priority] || 'bg-gray-100 text-gray-800';
}

// Fungsi untuk menampilkan notifikasi
function showNotification(message, type = 'info') {
    const container = document.getElementById('notification-container');
    
    const notification = document.createElement('div');
    notification.className = `notification p-4 rounded-lg shadow-lg animate-fade-in ${type === 'success' ? 'bg-green-100 text-green-800 border border-green-200' : type === 'warning' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' : 'bg-blue-100 text-blue-800 border border-blue-200'}`;
    notification.innerHTML = `
        <div class="flex items-center gap-2">
            <span class="font-medium">${message}</span>
        </div>
    `;
    
    container.appendChild(notification);
    
    // Hapus notifikasi setelah 3 detik
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(20px)';
        notification.style.transition = 'all 0.3s ease';
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 3000);
}

// Fungsi untuk inisialisasi
function init() {
    // Load todos dari localStorage
    todos = JSON.parse(localStorage.getItem('todos')) || [];
    
    // Load filter dari localStorage
    const savedFilter = localStorage.getItem('todoFilter') || 'all';
    currentFilter = savedFilter;
    
    const filterSelect = document.getElementById('todo-filter');
    if (filterSelect) {
        filterSelect.value = savedFilter;
    }
    
    // Set tanggal minimum untuk input tanggal (hari ini)
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('todo-date');
    if (dateInput) {
        dateInput.min = today;
        dateInput.value = today;
    }
    
    // Update statistik
    updateStatistics();
    
    // Render todos
    renderTodosWithAnimation();
    
    // Event listener untuk input (Enter untuk menambahkan)
    const todoInput = document.getElementById('todo-input');
    if (todoInput) {
        todoInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                addTodo();
            }
        });
        
        // Auto-focus ke input saat halaman dimuat
        todoInput.focus();
    }
    
    // Event listener untuk filter
    if (filterSelect) {
        filterSelect.addEventListener('change', filterTodos);
    }
    
    console.log('Todo List initialized successfully!');
}

// Inisialisasi saat halaman dimuat
document.addEventListener('DOMContentLoaded', init);

// Ekspor fungsi ke global scope
window.addTodo = addTodo;
window.toggleTodo = toggleTodo;
window.markAsDone = markAsDone;
window.deleteTodo = deleteTodo;
window.confirmReset = confirmReset;
window.filterTodos = filterTodos;