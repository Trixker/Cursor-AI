(function(){
  const STORAGE_KEY = "tiny_tales_cart_v1";

  function readCart(){
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function writeCart(cart){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    document.dispatchEvent(new CustomEvent('cart:changed'));
  }

  function findLine(cart, productId){
    return cart.find(line => line.productId === productId);
  }

  function add(productId, qty = 1){
    const cart = readCart();
    const line = findLine(cart, productId);
    if(line){ line.qty += qty; }
    else { cart.push({ productId, qty }); }
    writeCart(cart);
  }

  function remove(productId){
    const cart = readCart().filter(l => l.productId !== productId);
    writeCart(cart);
  }

  function setQty(productId, qty){
    if (qty <= 0) return remove(productId);
    const cart = readCart();
    const line = findLine(cart, productId);
    if(line){ line.qty = qty; writeCart(cart); }
  }

  function clear(){ writeCart([]); }

  function items(){
    const cart = readCart();
    return cart.map(line => ({
      ...line,
      product: TinyTalesProducts.find(p => p.id === line.productId)
    })).filter(line => !!line.product);
  }

  function count(){
    return readCart().reduce((sum, l) => sum + l.qty, 0);
  }

  function subtotalCents(){
    return items().reduce((sum, l) => sum + (l.product.priceCents * l.qty), 0);
  }

  window.TinyTalesCart = { add, remove, setQty, clear, items, count, subtotalCents };
})();