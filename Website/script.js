$(() => {
  // ARROW FUNCTION: Keeps the code shorter and runs after the page has loaded.
  let products = [];
  let activeProduct = null;
  let category = "All";
  let currentIndex = 0;
  let currentList = [];
  let toastTimer;
  let spinning = false;

  // LOCAL STORAGE: Keeps cart, wishlist and discount data after closing the browser.
  let cart = JSON.parse(localStorage.getItem("byteCart") || "[]");
  let wishlist = JSON.parse(localStorage.getItem("byteWishlist") || "[]");
  let discount = Number(localStorage.getItem("byteDiscount") || 0);

  // SESSION STORAGE: Remembers whether the user has spun the discount wheel this session.
  let hasSpun = sessionStorage.getItem("byteHasSpun") === "true";

  // ARROW FUNCTION: Formats product prices in Nepali rupees.
  const money = (n) => `Rs. ${Number(n).toLocaleString("en-IN")}`;

  // ARROW FUNCTION: Finds a product using its unique ID.
  const productById = (id) => products.find((p) => Number(p.id) === Number(id));

  // ARROW FUNCTION: Provides a fallback image if a product image is missing.
  const safeImage = (url) =>
    url || "https://placehold.co/600x400/101b2b/35c8ff?text=BYTE";

  // LOCAL STORAGE: Saves updated shopping data in the browser.
  const save = () => {
    localStorage.setItem("byteCart", JSON.stringify(cart));
    localStorage.setItem("byteWishlist", JSON.stringify(wishlist));
    localStorage.setItem("byteDiscount", discount);
  };

  // JQUERY + DOM: Displays a temporary notification and removes it after a delay.
  const notify = (message) => {
    $("#toast").text(message).addClass("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("#toast").removeClass("show"), 2300);
  };

  // DOM MANIPULATION: Creates the HTML card used to display wishlist products.
  const cardHTML = (p) => `
    <article class="product-card">
      <div class="product-media" data-view="${p.id}">
        <img src="${safeImage(p.image)}" alt="${p.name}" loading="lazy">
        <span class="product-badge">${p.badge || p.category}</span>
        <button class="heart-btn ${wishlist.includes(p.id) ? "saved" : ""}" data-wish="${p.id}">
          ${wishlist.includes(p.id) ? "♥" : "♡"}
        </button>
      </div>
      <div class="product-info">
        <span class="product-category">${p.category}</span>
        <h3 data-view="${p.id}">${p.name}</h3>
        <p>${p.description}</p>
        <div class="product-bottom">
          <strong class="product-price">${money(p.price)}</strong>
          <button class="quick-view" data-view="${p.id}">Quick view ↗</button>
        </div>
      </div>
    </article>`;

  // PRODUCT FILTERING: Gets products matching the selected category and search text.
  const getFilteredProducts = () => {
    const term = $("#searchInput").val().toLowerCase().trim();

    let list = products.filter(
      (p) =>
        (!category || category==="All" || p.category === category) &&
        `${p.name} ${p.description} ${p.category}`.toLowerCase().includes(term),
    );

    // SORTING: Changes product order according to the selected option.
    const sort = $("#sortSelect").val();

    if (sort === "low") list.sort((a, b) => a.price - b.price);
    if (sort === "high") list.sort((a, b) => b.price - a.price);
    if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));

    return list;
  };

  // CIRCULAR CAROUSEL: Displays the selected product in the centre and neighbouring products around it.
  const renderShowcase = () => {
    if (!category) return;

    currentList = getFilteredProducts();
    $("#productCount").text(currentList.length);
    $("#showcaseTitle").text(
        category === "All"
        ? "All Products"
        : category === "PC"
        ? "Gaming PCs"
        : category,
      );
    if (!currentList.length) {
      $("#productShowcase").hide();
      $("#wheelEmpty").show().html(`
        <div class="empty-icon">⌕</div>
        <h3>No products found.</h3>
        <p>Try another search or select a different category.</p>
      `);
      return;
    }

    // Keeps the selected index valid when search or sorting changes the product list.
    currentIndex = currentIndex % currentList.length;

    const product = currentList[currentIndex];
    const previous =
      currentList[(currentIndex - 1 + currentList.length) % currentList.length];
    const next = currentList[(currentIndex + 1) % currentList.length];

    // DOM MANIPULATION: Updates the featured product information.
    $("#featuredImage").attr({
      src: safeImage(product.image),
      alt: product.name,
    });

    $("#featuredName").text(product.name);
    $("#featuredPrice").text(money(product.price));
    $("#featuredBadge").text(product.badge || "FEATURED PRODUCT");
    $("#showcaseTitle").text(category === "PC" ? "Gaming PCs" : category);
    $("#showcaseIndex").text(
      `${String(currentIndex + 1).padStart(2, "0")} / ${String(currentList.length).padStart(2, "0")}`,
    );

    $("#showcaseCount").text(`${currentList.length} PRODUCTS IN THIS CATEGORY`);

    // SWITCH ANIMATION: Forces a reflow so cardPop replays on every item change.
    const featured = $("#featuredProduct");
    featured.removeClass("is-switching");
    void featured[0].offsetWidth;
    featured.addClass("is-switching");

    // Creates clickable side products (with prices) to make the carousel feel circular.
    let sideHTML = "";

    if (currentList.length > 1) {
      sideHTML += `
        <button class="orbit-product orbit-left" data-wheel-index="${(currentIndex - 1 + currentList.length) % currentList.length}">
          <img src="${safeImage(previous.image)}" alt="${previous.name}">
          <span>${previous.name}</span>
          <small>${money(previous.price)}</small>
        </button>`;

      sideHTML += `
        <button class="orbit-product orbit-right" data-wheel-index="${(currentIndex + 1) % currentList.length}">
          <img src="${safeImage(next.image)}" alt="${next.name}">
          <span>${next.name}</span>
          <small>${money(next.price)}</small>
        </button>`;
    }

    $("#wheelItems").html(sideHTML);

    // CAROUSEL DOTS: Shows the current position in the product list.
    let dots = "";

    currentList.forEach((p, index) => {
      dots += `<button class="wheel-dot ${index === currentIndex ? "active" : ""}" data-wheel-index="${index}" aria-label="Show product ${index + 1}"></button>`;
    });

    $("#wheelDots").html(dots);

    // DOM MANIPULATION: Shows the carousel and hides the empty message.
    $("#wheelEmpty").hide();
    $("#productShowcase").show();

    $("#prevProduct").prop("disabled", currentList.length < 2);
    $("#nextProduct").prop("disabled", currentList.length < 2);
  };

  // CATEGORY SELECTION: Resets the carousel when a new category is selected.
  const selectCategory = (selected) => {
    category = selected;
    currentIndex = 0;

    $(".filter-btn").removeClass("active");
    $(`.filter-btn[data-category="${selected}"]`).addClass("active");

    renderShowcase();
  };

  // WISHLIST: Displays all products saved by the user.
  const renderWishlist = () => {
    wishlist = wishlist.filter((id) => productById(id));

    $("#wishlistGrid").html(
      wishlist.length
        ? products
            .filter((p) => wishlist.includes(p.id))
            .map(cardHTML)
            .join("")
        : '<div class="empty-state">Your wishlist is waiting for its first pick.</div>',
    );

    $("#wishlistCount,#wishNavCount").text(wishlist.length);
    save();
  };

  // WISHLIST TOGGLE: Adds or removes a product from the saved list.
  const toggleWishlist = (id) => {
    id = Number(id);

    wishlist = wishlist.includes(id)
      ? wishlist.filter((x) => x !== id)
      : [...wishlist, id];

    save();
    renderWishlist();
    renderShowcase();

    if (activeProduct && activeProduct.id === id) {
      $("#modalWish").text(wishlist.includes(id) ? "♥ Saved" : "♡ Wishlist");
    }

    notify(
      wishlist.includes(id) ? "Added to wishlist." : "Removed from wishlist.",
    );
  };

  // PRODUCT MODAL: Opens a detailed preview of the selected product.
  const openProduct = (id) => {
    activeProduct = productById(id);
    if (!activeProduct) return;

    $("#modalImage").attr({
      src: safeImage(activeProduct.image),
      alt: activeProduct.name,
    });

    $("#modalCategory").text(activeProduct.category);
    $("#modalName").text(activeProduct.name);
    $("#modalDescription").text(activeProduct.description);
    $("#modalPrice").text(money(activeProduct.price));

    $("#modalWish").text(
      wishlist.includes(activeProduct.id) ? "♥ Saved" : "♡ Wishlist",
    );

    $("#productModal").addClass("open");

    // SESSION STORAGE: Records the last viewed product for the current session.
    sessionStorage.setItem("byteLastViewed", String(activeProduct.id));

    let recent = JSON.parse(
      sessionStorage.getItem("byteRecentlyViewed") || "[]",
    );

    // Keeps the five most recently viewed product IDs.
    recent = [
      activeProduct.id,
      ...recent.filter((id) => id !== activeProduct.id),
    ].slice(0, 5);

    sessionStorage.setItem("byteRecentlyViewed", JSON.stringify(recent));
  };

  const closeProduct = () => $("#productModal").removeClass("open");

  // SHOPPING CART: Adds a product or increases its quantity if already present.
  const addToCart = (id) => {
    const item = cart.find((x) => Number(x.id) === Number(id));

    if (item) {
      item.qty++;
    } else {
      cart.push({ id: Number(id), qty: 1 });
    }

    save();
    renderCart();
    notify("Added to your bag.");
  };

  // CART CALCULATION: Calculates subtotal, discount and final amount.
  const renderCart = () => {
    cart = cart.filter((x) => productById(x.id));

    const subtotal = cart.reduce(
      (sum, x) => sum + productById(x.id).price * x.qty,
      0,
    );

    const reduction = Math.round((subtotal * discount) / 100);

    // DOM MANIPULATION: Creates a cart row for every selected product.
    $("#cartItems").html(
      cart.length
        ? cart
            .map((x) => {
              const p = productById(x.id);

              return `
              <div class="cart-row">
                <img src="${safeImage(p.image)}" alt="${p.name}">
                <div>
                  <h4>${p.name}</h4>
                  <small>${money(p.price)} each</small>
                  <div class="qty-controls">
                    <button data-qty="${p.id}" data-step="-1">−</button>
                    <span>${x.qty}</span>
                    <button data-qty="${p.id}" data-step="1">+</button>
                    <button class="remove-item" data-remove="${p.id}">Remove</button>
                  </div>
                </div>
                <strong>${money(p.price * x.qty)}</strong>
              </div>`;
            })
            .join("")
        : '<div class="empty-state">Your bag is empty.</div>',
    );

    $("#cartCount").text(cart.reduce((n, x) => n + x.qty, 0));
    $("#cartSubtotal").text(money(subtotal));
    $("#cartDiscount").text(`− ${money(reduction)}`);
    $("#cartTotal").text(money(subtotal - reduction));

    save();
  };

  // CART DRAWER: Slides the shopping cart into or out of view.
  const openCart = () => $("#cartPanel,#drawerScrim").addClass("open");
  const closeCart = () => $("#cartPanel,#drawerScrim").removeClass("open");

  // AJAX: Requests products.json without reloading the entire webpage.
  $.ajax({
    url: "products.json",
    dataType: "json",
    cache: false,
  })
    .done((data) => {
      // AJAX SUCCESS: Stores the retrieved product data and updates the page.
      products = data;
      renderWishlist();
      renderCart();
      $("#productCount").text(products.length);
      renderShowcase();
    })
    .fail(() => {
      // AJAX ERROR: Displays a message if the product file cannot be loaded.
      $("#wheelEmpty").html(`
      <div class="empty-icon">!</div>
      <h3>Unable to load products.</h3>
      <p>Check products.json and run the website using Live Server.</p>
    `);
    });

  // JQUERY EVENT HANDLING: Detects which category button the user clicks.
  $("#categoryFilters").on("click", ".filter-btn", function () {
    const nextCategory = $(this).data("category");
    category = nextCategory;
    $(".filter-btn").removeClass("active");
    $(this).addClass("active");
    index = 0;
    renderShowcase();
  });

  // JQUERY EVENT HANDLING: Refreshes products when search text changes.
  $("#searchInput").on("input", () => {
    currentIndex = 0;
    if (category) renderShowcase();
  });

  // JQUERY EVENT HANDLING: Refreshes the carousel when sorting changes.
  $("#sortSelect").on("change", () => {
    currentIndex = 0;
    if (category) renderShowcase();
  });

  // CAROUSEL NAVIGATION: Moves to the next product in the selected category.
  $("#nextProduct").on("click", () => {
    if (!currentList.length) return;
    currentIndex = (currentIndex + 1) % currentList.length;
    renderShowcase();
  });

  // CAROUSEL NAVIGATION: Moves backwards, wrapping around at the first product.
  $("#prevProduct").on("click", () => {
    if (!currentList.length) return;
    currentIndex = (currentIndex - 1 + currentList.length) % currentList.length;
    renderShowcase();
  });

  // EVENT DELEGATION: Handles clicks on carousel items created dynamically.
  $("#wheelItems,#wheelDots").on("click", "[data-wheel-index]", (e) => {
    currentIndex = Number($(e.currentTarget).data("wheel-index"));
    renderShowcase();
  });

  // FEATURED PRODUCT: Opens the preview modal for the centre product.
  $("#featuredProduct").on("click", () => {
    if (currentList.length) openProduct(currentList[currentIndex].id);
  });

  // EVENT DELEGATION: Opens product previews from wishlist cards.
  $("#wishlistGrid").on("click", "[data-view]", (e) => {
    openProduct($(e.currentTarget).data("view"));
  });

  // EVENT DELEGATION: Adds or removes wishlist items from wishlist cards.
  $("#wishlistGrid").on("click", "[data-wish]", (e) => {
    e.stopPropagation();
    toggleWishlist($(e.currentTarget).data("wish"));
  });

  // PRODUCT MODAL: Adds the currently displayed product to the cart.
  $("#modalAdd").on("click", () => {
    if (activeProduct) {
      addToCart(activeProduct.id);
      closeProduct();
    }
  });

  // PRODUCT MODAL: Toggles the current product's wishlist status.
  $("#modalWish").on("click", () => {
    if (activeProduct) toggleWishlist(activeProduct.id);
  });

  $("#closeModal").on("click", closeProduct);

  // MODAL BACKDROP: Closes the preview when the area outside it is clicked.
  $("#productModal").on("click", (e) => {
    if (e.target.id === "productModal") closeProduct();
  });

  // CART DRAWER: Opens and closes the shopping bag.
  $("#cartBtn").on("click", openCart);
  $("#closeCart,#drawerScrim").on("click", closeCart);

  // EVENT DELEGATION: Changes cart quantity using the plus and minus buttons.
  $("#cartItems").on("click", "[data-qty]", (e) => {
    const button = $(e.currentTarget);
    const id = Number(button.data("qty"));
    const item = cart.find((x) => x.id === id);

    if (item) {
      item.qty += Number(button.data("step"));

      // Removes the item if its quantity reaches zero.
      if (item.qty < 1) cart = cart.filter((x) => x.id !== id);

      save();
      renderCart();
    }
  });

  // EVENT DELEGATION: Removes a product completely from the shopping cart.
  $("#cartItems").on("click", "[data-remove]", (e) => {
    const id = Number($(e.currentTarget).data("remove"));
    cart = cart.filter((x) => x.id !== id);
    save();
    renderCart();
  });

  // DISCOUNT WHEEL: Each array position represents one wheel segment and its prize.
  const prizes = [5, 10, 15, 20, 0, 10, 5, 15];

  // WHEEL STATUS: Prevents another spin during the same browser session.
  const updateWheelStatus = () => {
    if (hasSpun) {
      $("#discountStatus").text(
        discount > 0
          ? `You've already unlocked ${discount}% off!`
          : "You've already used your spin.",
      );

      $("#spinWheel").prop("disabled", true).text("ALREADY SPUN");
    } else {
      $("#discountStatus").text("One spin per browser session.");
    }
  };

  // JQUERY: Opens the discount wheel popup.
  $("#openWheel").on("click", () => $("#wheelModal").addClass("open"));

  $("#closeWheel").on("click", () => $("#wheelModal").removeClass("open"));

  // MODAL BACKDROP: Closes the wheel when the outside area is clicked.
  $("#wheelModal").on("click", (e) => {
    if (e.target.id === "wheelModal") $("#wheelModal").removeClass("open");
  });

  // WHEEL SPIN: Randomly selects a prize and rotates the wheel to its segment.
  $("#spinWheel").on("click", () => {
    if (spinning || hasSpun) return;

    spinning = true;
    $("#spinWheel").prop("disabled", true).text("SPINNING...");

    const prizeIndex = Math.floor(Math.random() * prizes.length);
    const prize = prizes[prizeIndex];

    // Calculates the rotation needed to align the selected segment with the pointer.
    const segmentAngle = 360 / prizes.length;
    const rotation =
      360 * 6 + (360 - prizeIndex * segmentAngle - segmentAngle / 2);

    $("#wheel").css("transform", `rotate(${rotation}deg)`);

    // TIMEOUT: Waits for the wheel animation to finish before displaying the prize.
    setTimeout(() => {
      discount = prize;
      hasSpun = true;

      sessionStorage.setItem("byteHasSpun", "true");
      localStorage.setItem("byteDiscount", discount);

      $("#wheelResult").text(
        prize > 0
          ? `Congratulations! You unlocked ${prize}% OFF.`
          : "No discount this time. Better luck next time!",
      );

      $("#spinWheel").text("SPIN COMPLETED");
      $("#discountStatus").text(
        prize > 0 ? `${prize}% discount unlocked!` : "Spin already used.",
      );

      renderCart();
      spinning = false;
    }, 4700);
  });

  // CHECKOUT DEMO: Displays a message and clears the cart without collecting payment.
  $("#checkoutBtn").on("click", () => {
    if (!cart.length) {
      notify("Your shopping bag is empty.");
      return;
    }

    cart = [];
    save();
    renderCart();
    closeCart();
    notify("Demo checkout completed!");
  });

  // THEME TOGGLE: Changes between dark and light mode and saves the preference.
  const applyTheme = (theme) => {
    $("html").attr("data-theme", theme);
    localStorage.setItem("byteTheme", theme);
    $("#themeBtn").text(theme === "dark" ? "☼" : "☾");
  };

  applyTheme(localStorage.getItem("byteTheme") || "dark");

  $("#themeBtn").on("click", () => {
    const currentTheme = $("html").attr("data-theme");
    applyTheme(currentTheme === "dark" ? "light" : "dark");
  });

  // HAMBURGER MENU: Opens or closes the dropdown navigation.
  $("#menuBtn").on("click", () => {
    $("#navMenu").toggleClass("open");
    $("#menuBtn").toggleClass("active");
  });

  // MENU NAVIGATION: Closes the dropdown after selecting a link.
  $("#navMenu").on("click", "a", () => {
    $("#navMenu").removeClass("open");
    $("#menuBtn").removeClass("active");
  });

  // DOCUMENT EVENT: Closes the menu when the user clicks outside it.
  $(document).on("click", (e) => {
    if (!$(e.target).closest("#navMenu,#menuBtn").length) {
      $("#navMenu").removeClass("open");
      $("#menuBtn").removeClass("active");
    }
  });

  // KEYBOARD EVENT: Escape closes popups; Left/Right browse the wheel when no modal/input is focused.
  $(document).on("keydown", (e) => {
    if (e.key === "Escape") {
      closeProduct();
      closeCart();
      $("#wheelModal").removeClass("open");
      $("#navMenu").removeClass("open");
      $("#menuBtn").removeClass("active");
      return;
    }

    const inInput = $(e.target).is("input, select, textarea");
    const modalOpen = $(".modal-backdrop.open, .cart-drawer.open").length > 0;

    if (!inInput && !modalOpen && category && currentList.length > 1) {
      if (e.key === "ArrowRight") {
        currentIndex = (currentIndex + 1) % currentList.length;
        renderShowcase();
      } else if (e.key === "ArrowLeft") {
        currentIndex =
          (currentIndex - 1 + currentList.length) % currentList.length;
        renderShowcase();
      }
    }
  });

  // INITIALIZATION: Updates the discount status when the page first loads.
  updateWheelStatus();
});
