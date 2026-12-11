const linkForm = document.getElementById('linkForm');
const linkInput = document.getElementById('linkInput');
const errorText = document.getElementById('errorText');
const resultsContainer = document.getElementById('resultsContainer');
const shortenBtn = document.getElementById('shortenBtn');
const menuIcon = document.getElementById('menuIcon');
const navMenu = document.getElementById('navMenu');

// Mobile menu toggle
menuIcon.addEventListener('click', function () {
  navMenu.classList.toggle('open');
});

// Get saved links from local storage
let linksArray = JSON.parse(localStorage.getItem('myShortLinks')) || [];
displayLinks();

// Form submit event
linkForm.addEventListener('submit', async function (e) {
  e.preventDefault();
  const userLink = linkInput.value.trim();

  if (userLink === '') {
    errorText.textContent = 'Please add a link';
    errorText.classList.add('show');
    linkInput.classList.add('input-error');
    return;
  }

  // Add https:// if user forgot it
  let validLink = userLink;
  if (!validLink.startsWith('http://') && !validLink.startsWith('https://')) {
    validLink = 'https://' + validLink;
  }

  errorText.classList.remove('show');
  linkInput.classList.remove('input-error');
  shortenBtn.textContent = 'Shortening...';
  shortenBtn.disabled = true;

  try {
    const res = await fetch('https://is.gd' + encodeURIComponent(validLink));
    const data = await res.json();

    if (data.shorturl) {
      linksArray.unshift({
        original: userLink,
        short: data.shorturl
      });

      localStorage.setItem('myShortLinks', JSON.stringify(linksArray));
      displayLinks();
      linkInput.value = '';
    } else {
      errorText.textContent = 'Please enter a valid URL';
      errorText.classList.add('show');
      linkInput.classList.add('input-error');
    }
  } catch (error) {
    errorText.textContent = 'Something went wrong. Try again.';
    errorText.classList.add('show');
    linkInput.classList.add('input-error');
  }

  shortenBtn.textContent = 'Shorten It!';
  shortenBtn.disabled = false;
});

// Show links on the page
function displayLinks() {
  resultsContainer.innerHTML = '';

  for (let i = 0; i < linksArray.length; i++) {
    const item = linksArray[i];

    const box = document.createElement('div');
    box.className = 'result-box';

    const oldSpan = document.createElement('span');
    oldSpan.className = 'old-url';
    oldSpan.textContent = item.original;

    const rightDiv = document.createElement('div');
    rightDiv.className = 'right-side';

    const shortAnchor = document.createElement('a');
    shortAnchor.className = 'new-url';
    shortAnchor.href = item.short;
    shortAnchor.target = '_blank';
    shortAnchor.textContent = item.short;

    const copyBtn = document.createElement('button');
    copyBtn.className = 'copy-button';
    copyBtn.textContent = 'Copy';

    copyBtn.addEventListener('click', function () {
      navigator.clipboard.writeText(item.short);

      const allCopyBtns = document.querySelectorAll('.copy-button');
      allCopyBtns.forEach(function (btn) {
        btn.textContent = 'Copy';
        btn.classList.remove('copied-state');
      });

      copyBtn.textContent = 'Copied!';
      copyBtn.classList.add('copied-state');
    });

    rightDiv.appendChild(shortAnchor);
    rightDiv.appendaChild(copyBtn);
    box.appendChild(oldSpan);
    box.appendChild(rightDiv);

    resultsContainer.appendChild(box);
  }
}
