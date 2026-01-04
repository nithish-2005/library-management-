// filepath: frontend/script.js
const API = "http://localhost:5000/api/books";
const bookForm = document.getElementById('bookForm');
const loadBooksBtn = document.getElementById('loadBooksBtn');
const booksContainer = document.getElementById('booksContainer');
const loading = document.getElementById('loading');
const errorDiv = document.getElementById('error');

// Load books (all or filtered)
async function loadBooks(url = API) {
  loading.classList.remove('hidden');
  errorDiv.classList.add('hidden');
  booksContainer.innerHTML = '';
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to load books');
    const books = await response.json();
    books.forEach(book => {
      const card = document.createElement('div');
      card.className = 'book-card';
      card.innerHTML = `
        <h3>${book.title}</h3>
        <p><strong>Author:</strong> ${book.author}</p>
        <p><strong>Category:</strong> ${book.category}</p>
        <p><strong>Published Year:</strong> ${book.publishedYear}</p>
        <p><strong>Available Copies:</strong> ${book.availableCopies}</p>
        <p><small>ID: ${book._id}</small></p>
        <div class="book-actions">
          <button onclick="updateCopies('${book._id}', 1)">+ Copy</button>
          <button onclick="updateCopies('${book._id}', -1)">- Copy</button>
          <input type="text" id="newCat-${book._id}" placeholder="New category">
          <button onclick="updateCategory('${book._id}')">Update Category</button>
          <button onclick="deleteBook('${book._id}')" style="background: #dc3545;">Delete</button>
        </div>
      `;
      booksContainer.appendChild(card);
    });
  } catch (err) {
    errorDiv.textContent = err.message;
    errorDiv.classList.remove('hidden');
  } finally {
    loading.classList.add('hidden');
  }
}

// Add book
bookForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('title').value.trim();
  const author = document.getElementById('author').value.trim();
  const category = document.getElementById('category').value.trim();
  const publishedYear = parseInt(document.getElementById('publishedYear').value);
  const availableCopies = parseInt(document.getElementById('availableCopies').value);
  if (!title || !author || !category || isNaN(publishedYear) || isNaN(availableCopies)) {
    alert('Please fill in all fields correctly');
    return;
  }
  try {
    const response = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, author, category, publishedYear, availableCopies })
    });
    if (!response.ok) throw new Error('Failed to add book');
    bookForm.reset();
    loadBooks();
  } catch (err) {
    alert(err.message);
  }
});

// Update copies
async function updateCopies(id, change) {
  try {
    const response = await fetch(`${API}/${id}/copies`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ change })
    });
    if (!response.ok) throw new Error((await response.json()).error);
    loadBooks();
  } catch (err) {
    alert(err.message);
  }
}

// Update category
async function updateCategory(id) {
  const category = document.getElementById(`newCat-${id}`).value.trim();
  if (!category) return alert('Enter new category');
  try {
    const response = await fetch(`${API}/${id}/category`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category })
    });
    if (!response.ok) throw new Error((await response.json()).error);
    loadBooks();
  } catch (err) {
    alert(err.message);
  }
}

// Delete book
async function deleteBook(id) {
  if (!confirm('Delete book?')) return;
  try {
    const response = await fetch(`${API}/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error((await response.json()).error);
    loadBooks();
  } catch (err) {
    alert(err.message);
  }
}

// Event listeners
loadBooksBtn.addEventListener('click', () => loadBooks());
document.getElementById('filterByCategoryBtn').addEventListener('click', () => {
  const category = document.getElementById('filterCategory').value.trim();
  if (!category) return alert('Enter category');
  loadBooks(`${API}/category/${category}`);
});
document.getElementById('filterByYearBtn').addEventListener('click', () => loadBooks(`${API}/year/2015`));