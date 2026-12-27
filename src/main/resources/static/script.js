(() => {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const API = '/api/items';
    const byId = (id) => document.getElementById(id);
    const form = byId('itemForm');
    const tableBody = byId('itemsTable');
    const message = byId('message');
    const saveButton = byId('saveButton');
    const cancelButton = byId('cancelButton');
    const formTitle = byId('formTitle');
    const searchInput = byId('searchInput');
    const fields = {
      id: byId('itemId'), name: byId('name'), sku: byId('sku'),
      category: byId('category'), quantity: byId('quantity'),
      price: byId('price'), supplier: byId('supplier')
    };
    let items = [];

    if (!form || !tableBody || !message || !saveButton) {
      console.error('Inventory page is missing required HTML elements.');
      return;
    }

    function showMessage(text, isError = false) {
      message.textContent = text;
      message.classList.toggle('error', isError);
    }

    function escapeHtml(value) {
      return String(value ?? '').replace(/[&<>"']/g, ch => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      })[ch]);
    }

    async function request(url, options = {}) {
      const response = await fetch(url, options);
      if (!response.ok) {
        let detail = '';
        try {
          const body = await response.json();
          detail = body.detail || body.message || body.error || '';
        } catch (_) {
          try { detail = await response.text(); } catch (_) { /* ignore */ }
        }
        throw new Error(detail || `Server error (${response.status}). Check Spring Boot and MySQL.`);
      }
      if (response.status === 204) return null;
      return response.json();
    }

    function updateStats() {
      byId('totalProducts').textContent = items.length;
      byId('totalUnits').textContent = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
      byId('lowStock').textContent = items.filter(item => Number(item.quantity) <= 5).length;
    }

    function renderItems() {
      const query = (searchInput?.value || '').trim().toLowerCase();
      const filtered = items.filter(item =>
        [item.name, item.sku, item.category, item.supplier]
          .some(value => String(value || '').toLowerCase().includes(query)));
      if (!filtered.length) {
        tableBody.innerHTML = '<tr><td colspan="7" class="empty">No inventory items found.</td></tr>';
        return;
      }
      tableBody.innerHTML = filtered.map(item => `
        <tr>
          <td><strong>${escapeHtml(item.name)}</strong></td>
          <td>${escapeHtml(item.sku)}</td>
          <td>${escapeHtml(item.category || '-')}</td>
          <td><span class="${Number(item.quantity) <= 5 ? 'low' : 'normal'}">${Number(item.quantity)} units</span></td>
          <td>₹${Number(item.price).toFixed(2)}</td>
          <td>${escapeHtml(item.supplier || '-')}</td>
          <td><button class="edit" type="button" data-edit-id="${item.id}">Edit</button>
              <button class="delete" type="button" data-delete-id="${item.id}">Delete</button></td>
        </tr>`).join('');
    }

    async function loadItems() {
      try {
        items = await request(API);
        renderItems();
        updateStats();
      } catch (error) {
        tableBody.innerHTML = `<tr><td colspan="7" class="empty">${escapeHtml(error.message)}</td></tr>`;
        showMessage(error.message, true);
      }
    }

    function resetForm() {
      form.reset();
      fields.id.value = '';
      formTitle.textContent = 'Add new item';
      saveButton.textContent = 'Save item';
      cancelButton?.classList.add('hidden');
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const id = fields.id.value;
      const payload = {
        name: fields.name.value.trim(),
        sku: fields.sku.value.trim(),
        category: fields.category.value.trim(),
        quantity: Number(fields.quantity.value),
        price: Number(fields.price.value),
        supplier: fields.supplier.value.trim()
      };
      if (!payload.name || !payload.sku || fields.quantity.value === '' || fields.price.value === '') {
        showMessage('Please complete all required fields.', true);
        return;
      }

      saveButton.disabled = true;
      saveButton.textContent = id ? 'Updating...' : 'Saving...';
      showMessage('Saving item...');
      try {
        await request(id ? `${API}/${encodeURIComponent(id)}` : API, {
          method: id ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        resetForm();
        showMessage(id ? 'Item updated successfully.' : 'Item saved successfully.');
        await loadItems();
      } catch (error) {
        showMessage(error.message, true);
      } finally {
        saveButton.disabled = false;
        if (!fields.id.value) saveButton.textContent = 'Save item';
      }
    });

    tableBody.addEventListener('click', async (event) => {
      const editButton = event.target.closest('[data-edit-id]');
      const deleteButton = event.target.closest('[data-delete-id]');
      if (editButton) {
        const item = items.find(entry => Number(entry.id) === Number(editButton.dataset.editId));
        if (!item) return;
        fields.id.value = item.id;
        fields.name.value = item.name || '';
        fields.sku.value = item.sku || '';
        fields.category.value = item.category || '';
        fields.quantity.value = item.quantity ?? 0;
        fields.price.value = item.price ?? 0;
        fields.supplier.value = item.supplier || '';
        formTitle.textContent = 'Update item';
        saveButton.textContent = 'Update item';
        cancelButton?.classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      if (deleteButton && window.confirm('Delete this item?')) {
        try {
          await request(`${API}/${encodeURIComponent(deleteButton.dataset.deleteId)}`, { method: 'DELETE' });
          showMessage('Item deleted successfully.');
          await loadItems();
        } catch (error) { showMessage(error.message, true); }
      }
    });

    cancelButton?.addEventListener('click', resetForm);
    searchInput?.addEventListener('input', renderItems);
    loadItems();
  });
})();
