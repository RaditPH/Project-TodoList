class TodoApp {
    constructor() {
        this.todos = JSON.parse(localStorage.getItem('todos')) || [];
        this.currentFilter = 'all';
        this.initializeElements();
        this.attachEventListeners();
        this.renderTodos();
    }

    initializeElements() {
        this.todoForm = document.getElementById('todoForm');
        this.todoInput = document.getElementById('todoInput');
        this.dateInput = document.getElementById('dateInput');
        this.errorMessage = document.getElementById('errorMessage');
        this.filterSelect = document.getElementById('filterSelect');
        this.deleteAllBtn = document.getElementById('deleteAllBtn');
        this.todoList = document.getElementById('todoList');
    }

    attachEventListeners() {
        this.todoForm.addEventListener('submit', (e) => this.handleAddTodo(e));
        this.filterSelect.addEventListener('change', (e) => this.handleFilter(e));
        this.deleteAllBtn.addEventListener('click', () => this.handleDeleteAll());
    }

    handleAddTodo(e) {
        e.preventDefault();
        
        const task = this.todoInput.value.trim();
        const dueDate = this.dateInput.value;
        
        if (!this.validateInputs(task, dueDate)) {
            return;
        }

        const newTodo = {
            id: Date.now(),
            task: task,
            dueDate: dueDate,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.unshift(newTodo);
        this.saveTodos();
        this.renderTodos();
        this.resetForm();
        this.showSuccess();
    }

    validateInputs(task, dueDate) {
        this.clearError();

        if (!task) {
            this.showError('Task is required');
            return false;
        }

        if (task.length < 3) {
            this.showError('Task must be at least 3 characters long');
            return false;
        }

        if (!dueDate) {
            this.showError('Due date is required');
            return false;
        }

        const selectedDate = new Date(dueDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (selectedDate < today) {
            this.showError('Due date cannot be in the past');
            return false;
        }

        const isDuplicate = this.todos.some(todo => 
            todo.task.toLowerCase() === task.toLowerCase() && !todo.completed
        );

        if (isDuplicate) {
            this.showError('This task already exists');
            return false;
        }

        return true;
    }

    showError(message) {
        this.errorMessage.textContent = message;
        this.errorMessage.style.color = '#ff6b6b';
    }

    showSuccess() {
        this.errorMessage.textContent = 'Task added successfully!';
        this.errorMessage.style.color = '#66bb6a';
        setTimeout(() => this.clearError(), 2000);
    }

    clearError() {
        this.errorMessage.textContent = '';
    }

    resetForm() {
        this.todoForm.reset();
        this.todoInput.focus();
    }

    handleFilter(e) {
        this.currentFilter = e.target.value;
        this.renderTodos();
    }

    handleDeleteAll() {
        if (this.todos.length === 0) {
            this.showError('No tasks to delete');
            return;
        }

        if (confirm('Are you sure you want to delete all tasks?')) {
            this.todos = [];
            this.saveTodos();
            this.renderTodos();
            this.showSuccess();
        }
    }

    handleToggleComplete(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.renderTodos();
        }
    }

    handleDeleteTodo(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.todos = this.todos.filter(t => t.id !== id);
            this.saveTodos();
            this.renderTodos();
        }
    }

    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'completed':
                return this.todos.filter(todo => todo.completed);
            case 'pending':
                return this.todos.filter(todo => !todo.completed);
            default:
                return this.todos;
        }
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    isOverdue(dateString) {
        const dueDate = new Date(dateString);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        dueDate.setHours(0, 0, 0, 0);
        return dueDate < today;
    }

    renderTodos() {
        const filteredTodos = this.getFilteredTodos();
        
        if (filteredTodos.length === 0) {
            this.todoList.innerHTML = '<div class="no-tasks">No task found</div>';
            return;
        }

        this.todoList.innerHTML = filteredTodos.map(todo => `
            <div class="todo-item ${todo.completed ? 'completed' : ''}">
                <div class="task-text">${this.escapeHtml(todo.task)}</div>
                <div class="due-date ${this.isOverdue(todo.dueDate) && !todo.completed ? 'overdue' : ''}">
                    ${this.formatDate(todo.dueDate)}
                </div>
                <div class="status">
                    <span class="status-badge ${todo.completed ? 'status-completed' : 'status-pending'}">
                        ${todo.completed ? 'Completed' : 'Pending'}
                    </span>
                </div>
                <div class="actions">
                    <button class="action-btn complete-btn" onclick="todoApp.handleToggleComplete(${todo.id})" title="${todo.completed ? 'Mark as pending' : 'Mark as complete'}">
                        ${todo.completed ? '↺' : '✓'}
                    </button>
                    <button class="action-btn delete-btn" onclick="todoApp.handleDeleteTodo(${todo.id})" title="Delete task">
                        ×
                    </button>
                </div>
            </div>
        `).join('');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.todoApp = new TodoApp();
});
