 document.addEventListener('DOMContentLoaded', function() {
  document.querySelectorAll('.like-btn').forEach(button => {
    button.addEventListener('click', async function() {
      const postId = this.dataset.postId;
      const heartIcon = this.querySelector('i');
      const likeCount = this.querySelector('.like-count');
      
      // Toggle visual state
      const isLiked = heartIcon.classList.contains('fas');
      if (isLiked) {
        heartIcon.classList.remove('fas', 'fa-heart', 'text-danger');
        heartIcon.classList.add('far', 'fa-heart');
      } else {
        heartIcon.classList.remove('far', 'fa-heart');
        heartIcon.classList.add('fas', 'fa-heart', 'text-danger');
      }
      
      try {
        const response = await fetch(`/post/${postId}/like`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });
        
        if (response.ok) {
          const data = await response.json();
          likeCount.textContent = data.likes;
        }
      } catch (error) {
        console.error('Like failed:', error);
        // Revert visual state on error
        if (isLiked) {
          heartIcon.classList.remove('far', 'fa-heart');
          heartIcon.classList.add('fas', 'fa-heart', 'text-danger');
        } else {
          heartIcon.classList.remove('fas', 'fa-heart', 'text-danger');
          heartIcon.classList.add('far', 'fa-heart');
        }
      }
    });
  });
});