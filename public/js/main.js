import { apiFetch, setupNavbar, getUser } from './api.js';

setupNavbar();

const itemsContainer = document.getElementById('itemsContainer');

async function loadItems() {
  const search = document.getElementById('searchInput').value;
  const type = document.getElementById('typeFilter').value;
  const category = document.getElementById('categoryFilter').value;
  const location = document.getElementById('locationFilter').value;
  const sort = document.getElementById('sortFilter').value;

  const params = new URLSearchParams({ search, type, category, location, sort });

  try {
    const items = await apiFetch(`/items?${params.toString()}`);
    renderItems(items);
  } catch (err) {
    itemsContainer.innerHTML = `<p>Error loading items: ${err.message}</p>`;
  }
}

function renderItems(items) {
  if (items.length === 0) {
    itemsContainer.innerHTML = '<p>No items found matching your filters.</p>';
    return;
  }

  const currentUser = getUser();

  itemsContainer.innerHTML = items.map(item => `
    <article class="card">
      <div>
        <img src="${item.imageUrl}" alt="${item.title}">
        <span class="badge ${item.type === 'Lost' ? 'badge-lost' : 'badge-found'}">${item.type}</span>
        <span class="badge badge-status">${item.status}</span>
        <h3>${item.title}</h3>
        <p><small><strong>Category:</strong> ${item.category} | <strong>Location:</strong> ${item.location}</small></p>
        <p><small><strong>Date:</strong> ${new Date(item.date).toLocaleDateString()}</small></p>
        <p style="margin-top:8px;">${item.description}</p>
      </div>
      <div style="margin-top: 12px;">
        ${currentUser && item.status === 'Open' ? 
          `<button class="btn" style="width:100%" onclick="claimItem('${item._id}')">Claim / Contact</button>` : 
          `<small style="color:gray;">${item.status !== 'Open' ? 'Item already claimed/resolved' : 'Login to claim'}</small>`
        }
      </div>
    </article>
  `).join('');
}

window.claimItem = async (itemId) => {
  const proof = prompt('Enter details/proof to claim this item (e.g., color, unique mark, serial number):');
  if (!proof) return;

  try {
    await apiFetch('/claims', {
      method: 'POST',
      body: JSON.stringify({ itemId, proofDescription: proof })
    });
    alert('Claim submitted! Track it in your Dashboard.');
  } catch (err) {
    alert(err.message);
  }
};

document.getElementById('applyFiltersBtn').addEventListener('click', loadItems);
loadItems();