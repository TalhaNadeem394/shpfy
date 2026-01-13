/* File: assets/product.js */
document.addEventListener('DOMContentLoaded', function() {
  // 1. IMAGE ZOOM FUNCTIONALITY
  const imageZoom = document.querySelector('.product-image-zoom');
  if (imageZoom && imageZoom.dataset.zoomEnabled === 'true') {
    imageZoom.addEventListener('click', function(e) {
      const zoomSrc = this.dataset.zoomSrc;
      const zoomModal = document.createElement('div');
      zoomModal.className = 'zoom-modal';
      zoomModal.innerHTML = `
        <div class="zoom-modal-content">
          <img src="${zoomSrc}" alt="${this.alt}">
          <button class="zoom-close">&times;</button>
        </div>
      `;
      
      document.body.appendChild(zoomModal);
      document.body.style.overflow = 'hidden';
      
      // Close modal
      zoomModal.querySelector('.zoom-close').addEventListener('click', function() {
        document.body.removeChild(zoomModal);
        document.body.style.overflow = '';
      });
      
      zoomModal.addEventListener('click', function(e) {
        if (e.target === this) {
          document.body.removeChild(zoomModal);
          document.body.style.overflow = '';
        }
      });
    });
  }
  
  // 2. COUNTDOWN TIMER
  const countdownTimer = document.querySelector('.countdown-timer');
  if (countdownTimer) {
    const endDate = new Date(countdownTimer.dataset.endDate).getTime();
    
    function updateCountdown() {
      const now = new Date().getTime();
      const distance = endDate - now;
      
      if (distance < 0) {
        countdownTimer.innerHTML = '<span class="countdown-expired">Sale Ended!</span>';
        return;
      }
      
      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);
      
      document.querySelector('.days').textContent = days.toString().padStart(2, '0');
      document.querySelector('.hours').textContent = hours.toString().padStart(2, '0');
      document.querySelector('.minutes').textContent = minutes.toString().padStart(2, '0');
      document.querySelector('.seconds').textContent = seconds.toString().padStart(2, '0');
    }
    
    updateCountdown();
    setInterval(updateCountdown, 1000);
  }
  
  // 3. MEDIA THUMBNAILS
  const thumbnails = document.querySelectorAll('.media-thumbnail');
  const mainMedia = document.querySelector('.product-media-main');
  
  thumbnails.forEach(thumbnail => {
    thumbnail.addEventListener('click', function() {
      // Remove active class from all thumbnails
      thumbnails.forEach(t => t.classList.remove('active'));
      // Add active class to clicked thumbnail
      this.classList.add('active');
      
      // Get media ID and type
      const mediaId = this.dataset.mediaId;
      const mediaType = this.dataset.mediaType;
      
      // Update main media (simplified - in real app you'd fetch new media)
      console.log('Switching to media:', mediaId, mediaType);
      
      // You would typically make an AJAX request here to load the new media
      // Or pre-load all media and swap them
    });
  });
  
  // 4. COLOR SWATCHES
  const colorSwatches = document.querySelectorAll('.color-swatch');
  colorSwatches.forEach(swatch => {
    swatch.addEventListener('click', function() {
      const selectedValue = this.dataset.value;
      const optionIndex = this.dataset.optionIndex;
      
      // Update all swatches
      colorSwatches.forEach(s => s.classList.remove('active'));
      this.classList.add('active');
      
      // Find matching variant
      const variantSelect = document.getElementById('productSelect');
      if (variantSelect) {
        for (let option of variantSelect.options) {
          const optionValues = option.text.split(' / ');
          if (optionValues[optionIndex] === selectedValue) {
            variantSelect.value = option.value;
            variantSelect.dispatchEvent(new Event('change'));
            break;
          }
        }
      }
    });
  });
  
  // 5. BACK IN STOCK NOTIFICATION
  const backInStockForm = document.querySelector('.back-in-stock-form');
  if (backInStockForm) {
    backInStockForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const email = this.querySelector('.back-in-stock-email').value;
      const productId = this.dataset.productId;
      
      // Send to your back-in-stock service
      fetch('/apps/back-in-stock/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email,
          product_id: productId,
          variant_id: currentVariantId
        })
      })
      .then(response => response.json())
      .then(data => {
        alert('You will be notified when this product is back in stock!');
        this.reset();
      })
      .catch(error => {
        console.error('Error:', error);
        alert('There was an error. Please try again.');
      });
    });
  }
  
  // 6. WISHLIST FUNCTIONALITY
  const wishlistButton = document.querySelector('.wishlist-button');
  if (wishlistButton) {
    // Check if already in wishlist
    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    const isInWishlist = wishlist.some(item => item.id === productId);
    
    if (isInWishlist) {
      wishlistButton.classList.add('in-wishlist');
      wishlistButton.innerHTML = '<span class="heart-icon filled">❤</span> In Wishlist';
    }
    
    wishlistButton.addEventListener('click', function() {
      const productData = {
        id: productId,
        title: productTitle,
        price: productPrice,
        image: productImage,
        url: productUrl
      };
      
      let wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
      const index = wishlist.findIndex(item => item.id === productId);
      
      if (index > -1) {
        // Remove from wishlist
        wishlist.splice(index, 1);
        this.classList.remove('in-wishlist');
        this.innerHTML = '<span class="heart-icon">🤍</span> Add to Wishlist';
      } else {
        // Add to wishlist
        wishlist.push(productData);
        this.classList.add('in-wishlist');
        this.innerHTML = '<span class="heart-icon filled">❤</span> In Wishlist';
      }
      
      localStorage.setItem('wishlist', JSON.stringify(wishlist));
      
      // Update wishlist counter if it exists
      const wishlistCounter = document.querySelector('.wishlist-counter');
      if (wishlistCounter) {
        wishlistCounter.textContent = wishlist.length;
      }
    });
  }
});