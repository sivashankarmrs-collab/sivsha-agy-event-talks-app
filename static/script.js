document.addEventListener('DOMContentLoaded', () => {
    const refreshBtn = document.getElementById('refresh-btn');
    const btnText = refreshBtn.querySelector('.btn-text');
    const spinner = refreshBtn.querySelector('.spinner');
    const notesList = document.querySelector('.notes-list');
    const loadingMsg = document.querySelector('.loading-message');
    const errorMsg = document.querySelector('.error-message');

    const fetchNotes = async () => {
        // UI updates for loading state
        refreshBtn.disabled = true;
        btnText.textContent = 'Refreshing...';
        spinner.classList.remove('hidden');
        notesList.innerHTML = '';
        loadingMsg.classList.remove('hidden');
        errorMsg.classList.add('hidden');

        try {
            const response = await fetch('/api/notes');
            const data = await response.json();

            if (data.status === 'success') {
                renderNotes(data.notes);
            } else {
                throw new Error(data.message || 'Failed to fetch notes');
            }
        } catch (error) {
            console.error('Error fetching notes:', error);
            errorMsg.textContent = `Error: ${error.message}`;
            errorMsg.classList.remove('hidden');
        } finally {
            // Revert UI loading state
            refreshBtn.disabled = false;
            btnText.textContent = 'Refresh';
            spinner.classList.add('hidden');
            loadingMsg.classList.add('hidden');
        }
    };

    const renderNotes = (notes) => {
        if (notes.length === 0) {
            notesList.innerHTML = '<div style="text-align:center; padding: 2rem;">No release notes found.</div>';
            return;
        }

        notes.forEach(note => {
            const date = new Date(note.updated).toLocaleDateString(undefined, {
                year: 'numeric', month: 'short', day: 'numeric'
            });
            
            // Create a temporary div to extract raw text content from HTML for the tweet
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = note.content;
            const textContent = tempDiv.textContent || tempDiv.innerText || "";
            
            // Truncate text for tweet to leave room for URL
            let tweetText = `BigQuery Update (${date}): ${textContent.trim()}`;
            if (tweetText.length > 200) {
                tweetText = tweetText.substring(0, 197) + '...';
            }
            
            const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}&url=${encodeURIComponent(note.link)}`;

            const card = document.createElement('div');
            card.className = 'note-card';
            
            card.innerHTML = `
                <div class="note-header">
                    <h2 class="note-title">${note.title || 'Update'}</h2>
                    <span class="note-date">${date !== 'Invalid Date' ? date : ''}</span>
                </div>
                <div class="note-content">
                    ${note.content}
                </div>
                <div class="note-actions">
                    <a href="${tweetUrl}" target="_blank" rel="noopener noreferrer" class="tweet-btn" style="text-decoration:none; display:flex; align-items:center; gap:0.5rem; color:white;">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M5.026 15c6.038 0 9.341-5.003 9.341-9.334q.002-.211-.006-.422A6.7 6.7 0 0 0 16 3.542a6.7 6.7 0 0 1-1.889.518 3.3 3.3 0 0 0 1.447-1.817 6.5 6.5 0 0 1-2.087.793A3.286 3.286 0 0 0 7.875 6.03a9.32 9.32 0 0 1-6.767-3.429 3.29 3.29 0 0 0 1.018 4.382A3.3 3.3 0 0 1 .64 6.575v.045a3.29 3.29 0 0 0 2.632 3.218 3.2 3.2 0 0 1-.865.115 3 3 0 0 1-.614-.057 3.28 3.28 0 0 0 3.067 2.277A6.6 6.6 0 0 1 .78 13.58a6 6 0 0 1-.78-.045A9.34 9.34 0 0 0 5.026 15"/>
                        </svg>
                        Tweet this
                    </a>
                </div>
            `;
            
            notesList.appendChild(card);
        });
    };

    // Initial fetch
    fetchNotes();

    // Event listeners
    refreshBtn.addEventListener('click', fetchNotes);
});
