
const categories = [
  {
    name: "Electronics",
    icon: "⌘",
    number: "01",
    description: "Technology for everyday life",
    className: "electronics"
  },
  {
    name: "Fashion",
    icon: "✳",
    number: "02",
    description: "Find your personal style",
    className: "fashion"
  },
  {
    name: "Home & Living",
    icon: "⌂",
    number: "03",
    description: "Make your space feel special",
    className: "home-living"
  },
  {
    name: "Accessories",
    icon: "◈",
    number: "04",
    description: "The details that complete you",
    className: "accessories"
  }
];

function Categories({ onSelectCategory }) {
  const handleCategoryClick = (categoryName) => {
    onSelectCategory(categoryName);

    document.getElementById("products")?.scrollIntoView({
      behavior: "smooth"
    });
  };

  return (
    <section className="categories">
      <div className="categories-heading">
        <div>
          <span className="categories-eyebrow">CURATED FOR YOU</span>
          <h2>Explore Our Collections</h2>
          <p>Find something you'll love in every collection.</p>
        </div>

        <span className="categories-total">04 COLLECTIONS</span>
      </div>

      <div className="category-grid">
        {categories.map((category) => (
          <button
            type="button"
            className={`category-card category-${category.className}`}
            key={category.name}
            onClick={() => handleCategoryClick(category.name)}
          >
            <span className="category-number">{category.number}</span>

            <span className="category-icon">
              {category.icon}
            </span>

            <span className="category-card-content">
              <strong>{category.name}</strong>
              <small>{category.description}</small>
            </span>

            <span className="category-arrow">↗</span>
          </button>
        ))}
      </div>
    </section>
  );
}

export default Categories;
