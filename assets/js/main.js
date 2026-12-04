document.addEventListener('DOMContentLoaded', () => {
              document.querySelectorAll('.icon-share').forEach(button => button.addEventListener('click', event => {
                event.preventDefault();
                const icons = document.querySelector('.social-icons');
                if (icons) icons.style.display = getComputedStyle(icons).display === 'none' ? 'block' : 'none';
              }));
            });