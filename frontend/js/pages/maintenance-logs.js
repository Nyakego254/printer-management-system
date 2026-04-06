// maintenance-logs.js

document.addEventListener('DOMContentLoaded', function() {
    // === DOM elements ===
    const addLogBtn = document.getElementById('addLogBtn');
    const exportCsvBtn = document.getElementById('exportCsvBtn');
    const applyFiltersBtn = document.getElementById('applyFiltersBtn');
    const resetFiltersBtn = document.getElementById('resetFiltersBtn');
    const filterPrinter = document.getElementById('filterPrinter');
    const filterTechnician = document.getElementById('filterTechnician');
    const filterType = document.getElementById('filterType');
    const filterDate = document.getElementById('filterDate');
    const logsTableBody = document.getElementById('logsTableBody');
    const totalLogsEl = document.getElementById('totalLogs');
    const monthLogsEl = document.getElementById('monthLogs');
    const pendingIssuesEl = document.getElementById('pendingIssues');

    // Modal elements
    const modal = document.getElementById('logModal');
    const closeModal = document.getElementById('closeModal');
    const cancelModalBtn = document.getElementById('cancelModalBtn');
    const logForm = document.getElementById('logForm');
    const modalTitle = document.getElementById('modalTitle');
    const modalPrinter = document.getElementById('modalPrinter');
    const modalTechnician = document.getElementById('modalTechnician');
    const modalType = document.getElementById('modalType');
    const modalDescription = document.getElementById('modalDescription');
    const modalCost = document.getElementById('modalCost');
    const modalDate = document.getElementById('modalDate');
    const saveLogBtn = document.getElementById('saveLogBtn'); // but form submit will be used

    // State
    let logs = [];
    let printers = [];
    let editingId = null;

    // === Initial load ===
    loadData();
    renderFilters();
    renderLogs();
    updateSummary();

    // === Event Listeners ===
    addLogBtn.addEventListener('click', () => openModal());
    exportCsvBtn.addEventListener('click', exportToCsv);
    applyFiltersBtn.addEventListener('click', applyFilters);
    resetFiltersBtn.addEventListener('click', resetFilters);
    closeModal.addEventListener('click', closeModalHandler);
    cancelModalBtn.addEventListener('click', closeModalHandler);
    window.addEventListener('click', (e) => {
        if (e.target === modal) closeModalHandler();
    });

    logForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveLog();
    });

    // Use event delegation for edit/delete buttons (since table rows are dynamic)
    logsTableBody.addEventListener('click', (e) => {
        if (e.target.classList.contains('edit-btn')) {
            const id = e.target.dataset.id;
            editLog(id);
        } else if (e.target.classList.contains('delete-btn')) {
            const id = e.target.dataset.id;
            deleteLog(id);
        }
    });

    // === Functions ===

    function loadData() {
        // Get logs and printers from AppState (global from app.js)
        logs = AppState.getMaintenanceLogs ? AppState.getMaintenanceLogs() : [];
        printers = AppState.getPrinters ? AppState.getPrinters() : [];
    }

    function renderFilters() {
        // Populate printer dropdown in filters
        filterPrinter.innerHTML = '<option value="">All Printers</option>';
        printers.forEach(p => {
            filterPrinter.innerHTML += `<option value="${p.id}">${p.name} (${p.location})</option>`;
        });

        // Populate technician dropdown (unique technicians from logs)
        const techs = [...new Set(logs.map(log => log.technician))];
        filterTechnician.innerHTML = '<option value="">All Technicians</option>';
        techs.forEach(t => {
            filterTechnician.innerHTML += `<option value="${t}">${t}</option>`;
        });

        // Also populate printer dropdown in modal
        modalPrinter.innerHTML = '';
        printers.forEach(p => {
            modalPrinter.innerHTML += `<option value="${p.id}">${p.name} (${p.location})</option>`;
        });
    }

    function renderLogs() {
        const filtered = filterLogs();
        logsTableBody.innerHTML = '';
        filtered.forEach(log => {
            const printer = printers.find(p => p.id == log.printerId) || { name: 'Unknown' };
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${log.date}</td>
                <td>${printer.name}</td>
                <td>${log.technician}</td>
                <td>${log.type}</td>
                <td>${log.description}</td>
                <td>$${log.cost.toFixed(2)}</td>
                <td>
                    <button class="edit-btn" data-id="${log.id}">Edit</button>
                    <button class="delete-btn" data-id="${log.id}">Delete</button>
                </td>
            `;
            logsTableBody.appendChild(row);
        });
        updateSummary();
    }

    function filterLogs() {
        const printerId = filterPrinter.value;
        const technician = filterTechnician.value;
        const type = filterType.value;
        const date = filterDate.value;

        return logs.filter(log => {
            if (printerId && log.printerId != printerId) return false;
            if (technician && log.technician !== technician) return false;
            if (type && log.type !== type) return false;
            if (date && log.date !== date) return false;
            return true;
        });
    }

    function applyFilters() {
        renderLogs();
    }

    function resetFilters() {
        filterPrinter.value = '';
        filterTechnician.value = '';
        filterType.value = '';
        filterDate.value = '';
        renderLogs();
    }

    function updateSummary() {
        const filtered = filterLogs();
        totalLogsEl.textContent = filtered.length;

        const now = new Date();
        const currentMonth = now.getMonth() + 1;
        const currentYear = now.getFullYear();
        const monthLogs = filtered.filter(log => {
            const logDate = new Date(log.date);
            return logDate.getMonth() + 1 === currentMonth && logDate.getFullYear() === currentYear;
        }).length;
        monthLogsEl.textContent = monthLogs;

        // Pending issues: you might have a status field; if not, just show 0
        pendingIssuesEl.textContent = 0; // adjust if you have pending flag
    }

    function openModal(log = null) {
        editingId = log ? log.id : null;
        modalTitle.textContent = log ? 'Edit Maintenance Log' : 'Add Maintenance Log';

        if (log) {
            modalPrinter.value = log.printerId;
            modalTechnician.value = log.technician;
            modalType.value = log.type;
            modalDescription.value = log.description;
            modalCost.value = log.cost;
            modalDate.value = log.date;
        } else {
            // Clear form
            modalPrinter.value = '';
            modalTechnician.value = '';
            modalType.value = 'Repair';
            modalDescription.value = '';
            modalCost.value = '';
            modalDate.value = new Date().toISOString().split('T')[0];
        }

        modal.style.display = 'block';
    }

    function closeModalHandler() {
        modal.style.display = 'none';
    }

    function saveLog() {
        const logData = {
            printerId: modalPrinter.value,
            technician: modalTechnician.value,
            type: modalType.value,
            description: modalDescription.value,
            cost: parseFloat(modalCost.value),
            date: modalDate.value
        };

        if (editingId) {
            // Update existing log
            const index = logs.findIndex(l => l.id == editingId);
            if (index !== -1) {
                logs[index] = { ...logs[index], ...logData };
            }
            AppState.updateMaintenanceLog(editingId, logData); // assume AppState has this
        } else {
            // Add new log
            const newLog = {
                id: Date.now().toString(),
                ...logData
            };
            logs.push(newLog);
            AppState.addMaintenanceLog(newLog); // assume AppState has this
        }

        // Persist to localStorage (AppState should handle that)
        // Re-render
        renderLogs();
        renderFilters(); // in case new technician appears
        closeModalHandler();
    }

    function editLog(id) {
        const log = logs.find(l => l.id == id);
        if (log) openModal(log);
    }

    function deleteLog(id) {
        if (confirm('Are you sure you want to delete this log?')) {
            logs = logs.filter(l => l.id != id);
            AppState.deleteMaintenanceLog(id); // assume AppState has this
            renderLogs();
            renderFilters();
        }
    }

    function exportToCsv() {
        const filtered = filterLogs();
        if (filtered.length === 0) {
            alert('No logs to export.');
            return;
        }

        const headers = ['Date', 'Printer', 'Technician', 'Type', 'Description', 'Cost'];
        const rows = filtered.map(log => {
            const printer = printers.find(p => p.id == log.printerId) || { name: 'Unknown' };
            return [
                log.date,
                printer.name,
                log.technician,
                log.type,
                log.description,
                log.cost
            ];
        });

        const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `maintenance_logs_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    }
});