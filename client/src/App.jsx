import { useState, useEffect } from 'react'

const API_URL = '/api'

function App() {
  const [agents, setAgents] = useState([])
  const [categories, setCategories] = useState([])
  const [cart, setCart] = useState([])
  const [investments, setInvestments] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('popular')
  const [selectedAgent, setSelectedAgent] = useState(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [portfolioOpen, setPortfolioOpen] = useState(false)
  const [investModalAgent, setInvestModalAgent] = useState(null)
  const [investAmount, setInvestAmount] = useState('')
  const [checkoutSuccess, setCheckoutSuccess] = useState(false)
  const [investSuccess, setInvestSuccess] = useState(false)

  // Fetch initial data
  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/agents`).then(r => r.json()),
      fetch(`${API_URL}/categories`).then(r => r.json()),
      fetch(`${API_URL}/cart`).then(r => r.json()),
      fetch(`${API_URL}/investments`).then(r => r.json())
    ]).then(([agentsData, categoriesData, cartData, investmentsData]) => {
      setAgents(agentsData)
      setCategories(categoriesData)
      setCart(cartData)
      setInvestments(investmentsData)
      setLoading(false)
    })
  }, [])

  // Fetch filtered agents
  useEffect(() => {
    if (loading) return
    const params = new URLSearchParams()
    if (selectedCategory !== 'All') params.set('category', selectedCategory)
    if (searchQuery) params.set('search', searchQuery)
    if (sortBy) params.set('sort', sortBy)

    fetch(`${API_URL}/agents?${params}`)
      .then(r => r.json())
      .then(setAgents)
  }, [selectedCategory, searchQuery, sortBy, loading])

  const addToCart = async (agentId, e) => {
    e?.stopPropagation()
    const res = await fetch(`${API_URL}/cart`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agentId })
    })
    const data = await res.json()
    setCart(data)
  }

  const removeFromCart = async (agentId) => {
    const res = await fetch(`${API_URL}/cart/${agentId}`, { method: 'DELETE' })
    const data = await res.json()
    setCart(data)
  }

  const checkout = async () => {
    const res = await fetch(`${API_URL}/checkout`, { method: 'POST' })
    const data = await res.json()
    if (data.success) {
      setCart([])
      setCartOpen(false)
      setCheckoutSuccess(true)
    }
  }

  const openInvestModal = (agent, e) => {
    e?.stopPropagation()
    setInvestModalAgent(agent)
    setInvestAmount('')
    setSelectedAgent(null)
  }

  const submitInvestment = async () => {
    if (!investAmount || parseFloat(investAmount) <= 0) return

    const res = await fetch(`${API_URL}/investments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        agentId: investModalAgent.id,
        amount: parseFloat(investAmount)
      })
    })
    const data = await res.json()
    if (data.success) {
      setInvestments(data.investments)
      setInvestModalAgent(null)
      setInvestAmount('')
      setInvestSuccess(true)
    }
  }

  const isInCart = (agentId) => cart.some(c => c.id === agentId)
  const cartTotal = cart.reduce((sum, item) => sum + item.price, 0)

  const getAgentInvestment = (agentId) => investments.find(i => i.agentId === agentId)
  const totalInvested = investments.reduce((sum, i) => sum + i.amount, 0)
  const totalCurrentValue = investments.reduce((sum, i) => sum + i.currentValue, 0)
  const totalReturn = totalInvested > 0 ? ((totalCurrentValue - totalInvested) / totalInvested * 100).toFixed(1) : 0

  const renderStars = (rating) => {
    const fullStars = Math.floor(rating)
    const hasHalf = rating % 1 >= 0.5
    return '★'.repeat(fullStars) + (hasHalf ? '½' : '') + '☆'.repeat(5 - fullStars - (hasHalf ? 1 : 0))
  }

  const calculateProjectedReturn = (amount, rating) => {
    // Higher rated agents have better projected returns
    const baseReturn = rating * 3 // 3% per rating point annually
    const projectedReturn = amount * (baseReturn / 100)
    return { rate: baseReturn.toFixed(1), amount: projectedReturn.toFixed(2) }
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <div className="logo" onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}>
            <div className="logo-icon">🤖</div>
            <span>AgentHub</span>
          </div>

          <div className="search-bar">
            <input
              type="text"
              placeholder="Search agents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="header-actions">
            <button className="invest-btn" onClick={() => setPortfolioOpen(true)}>
              📈 Portfolio
              {investments.length > 0 && <span className="invest-count">{investments.length}</span>}
            </button>
            <button className="cart-btn" onClick={() => setCartOpen(true)}>
              🛒 Cart
              {cart.length > 0 && <span className="cart-count">{cart.length}</span>}
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="hero">
        <h1>Discover & Invest in AI Agents</h1>
        <p>Browse our curated marketplace of intelligent agents. Subscribe for productivity or invest for returns.</p>
      </section>

      {/* Main Content */}
      <main className="main">
        {/* Filters */}
        <div className="filters">
          <div className="category-pills">
            {categories.map(cat => (
              <button
                key={cat}
                className={`category-pill ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="filter-group">
            <label>Sort by:</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Agents Grid */}
        {loading ? (
          <div className="loading">
            <div className="loading-spinner"></div>
            <p>Loading agents...</p>
          </div>
        ) : agents.length === 0 ? (
          <div className="no-results">
            <div className="no-results-icon">🔍</div>
            <p>No agents found. Try adjusting your filters.</p>
          </div>
        ) : (
          <div className="agents-grid">
            {agents.map(agent => {
              const investment = getAgentInvestment(agent.id)
              return (
                <div key={agent.id} className="agent-card" onClick={() => setSelectedAgent(agent)}>
                  <div className="agent-card-header">
                    <img src={agent.image} alt={agent.name} className="agent-avatar" />
                    <div className="agent-info">
                      <h3 className="agent-name">{agent.name}</h3>
                      <span className="agent-category">{agent.category}</span>
                    </div>
                    {agent.popular && <span className="popular-badge">Popular</span>}
                  </div>
                  <div className="agent-card-body">
                    <p className="agent-description">{agent.description}</p>
                    <div className="agent-rating">
                      <span className="stars">{renderStars(agent.rating)}</span>
                      <span className="rating-value">{agent.rating}</span>
                      <span className="review-count">({agent.reviews.toLocaleString()} reviews)</span>
                    </div>
                    <div className="agent-features">
                      {agent.features.slice(0, 3).map(f => (
                        <span key={f} className="feature-tag">{f}</span>
                      ))}
                    </div>
                    {investment && (
                      <div className="agent-investment-stats">
                        <div className="investment-stat">
                          <span className="investment-stat-label">Your Investment</span>
                          <span className="investment-stat-value">${investment.amount.toLocaleString()}</span>
                        </div>
                        <div className="investment-stat">
                          <span className="investment-stat-label">Current Value</span>
                          <span className="investment-stat-value">${investment.currentValue.toLocaleString()}</span>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="agent-card-footer">
                    <div className="agent-price">
                      ${agent.price}<span>/{agent.priceUnit}</span>
                    </div>
                    <div className="card-actions">
                      <button
                        className="invest-card-btn"
                        onClick={(e) => openInvestModal(agent, e)}
                      >
                        💰 Invest
                      </button>
                      <button
                        className={`add-to-cart-btn ${isInCart(agent.id) ? 'in-cart' : ''}`}
                        onClick={(e) => addToCart(agent.id, e)}
                      >
                        {isInCart(agent.id) ? '✓' : '+ Cart'}
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>

      {/* Agent Detail Modal */}
      {selectedAgent && (
        <div className="modal-overlay" onClick={() => setSelectedAgent(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedAgent(null)}>×</button>
            <div className="modal-header">
              <img src={selectedAgent.image} alt={selectedAgent.name} className="agent-avatar" />
              <div>
                <h2 className="agent-name">{selectedAgent.name}</h2>
                <span className="agent-category">{selectedAgent.category}</span>
                <div className="agent-rating">
                  <span className="stars">{renderStars(selectedAgent.rating)}</span>
                  <span className="rating-value">{selectedAgent.rating}</span>
                  <span className="review-count">({selectedAgent.reviews.toLocaleString()} reviews)</span>
                </div>
              </div>
            </div>
            <div className="modal-body">
              <h3>About this Agent</h3>
              <p>{selectedAgent.description}</p>
              <h3>Features</h3>
              <ul className="features-list">
                {selectedAgent.features.map(f => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <h3>Investment Opportunity</h3>
              <p>Invest in {selectedAgent.name} and earn returns based on its performance and popularity. Higher-rated agents typically yield better returns.</p>
            </div>
            <div className="modal-footer">
              <div className="agent-price">
                ${selectedAgent.price}<span>/{selectedAgent.priceUnit}</span>
              </div>
              <div className="card-actions">
                <button
                  className="invest-card-btn"
                  onClick={(e) => openInvestModal(selectedAgent, e)}
                >
                  💰 Invest
                </button>
                <button
                  className={`add-to-cart-btn ${isInCart(selectedAgent.id) ? 'in-cart' : ''}`}
                  onClick={(e) => addToCart(selectedAgent.id, e)}
                >
                  {isInCart(selectedAgent.id) ? '✓ Added' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Investment Modal */}
      {investModalAgent && (
        <div className="modal-overlay" onClick={() => setInvestModalAgent(null)}>
          <div className="modal investment-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setInvestModalAgent(null)}>×</button>
            <div className="modal-header">
              <h2>Invest in Agent</h2>
            </div>
            <div className="modal-body">
              <div className="investment-agent-info">
                <img src={investModalAgent.image} alt={investModalAgent.name} />
                <div className="investment-agent-details">
                  <h4>{investModalAgent.name}</h4>
                  <span>{investModalAgent.category}</span>
                </div>
              </div>

              <div className="investment-stats-grid">
                <div className="stat-card">
                  <div className="stat-value">{investModalAgent.rating}</div>
                  <div className="stat-label">Rating</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">{(investModalAgent.rating * 3).toFixed(1)}%</div>
                  <div className="stat-label">Est. Annual Return</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">{investModalAgent.reviews.toLocaleString()}</div>
                  <div className="stat-label">Total Users</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">${(investModalAgent.reviews * investModalAgent.price * 0.1).toLocaleString()}</div>
                  <div className="stat-label">Market Cap</div>
                </div>
              </div>

              <div className="investment-input-group">
                <label>Investment Amount</label>
                <div className="investment-input-wrapper">
                  <span>$</span>
                  <input
                    type="number"
                    className="investment-input"
                    placeholder="0.00"
                    value={investAmount}
                    onChange={(e) => setInvestAmount(e.target.value)}
                    min="0"
                    step="100"
                  />
                </div>
                <div className="quick-amounts">
                  <button className="quick-amount-btn" onClick={() => setInvestAmount('100')}>$100</button>
                  <button className="quick-amount-btn" onClick={() => setInvestAmount('500')}>$500</button>
                  <button className="quick-amount-btn" onClick={() => setInvestAmount('1000')}>$1,000</button>
                  <button className="quick-amount-btn" onClick={() => setInvestAmount('5000')}>$5,000</button>
                </div>
              </div>

              {investAmount && parseFloat(investAmount) > 0 && (
                <div className="investment-projection">
                  <div className="projection-row">
                    <span>Investment Amount</span>
                    <span>${parseFloat(investAmount).toLocaleString()}</span>
                  </div>
                  <div className="projection-row">
                    <span>Est. Annual Return ({calculateProjectedReturn(parseFloat(investAmount), investModalAgent.rating).rate}%)</span>
                    <span>+${calculateProjectedReturn(parseFloat(investAmount), investModalAgent.rating).amount}</span>
                  </div>
                  <div className="projection-row">
                    <span>Projected Value (1 Year)</span>
                    <span>${(parseFloat(investAmount) + parseFloat(calculateProjectedReturn(parseFloat(investAmount), investModalAgent.rating).amount)).toLocaleString()}</span>
                  </div>
                </div>
              )}

              <button
                className="invest-submit-btn"
                onClick={submitInvestment}
                disabled={!investAmount || parseFloat(investAmount) <= 0}
              >
                Confirm Investment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Portfolio Sidebar */}
      <div className={`cart-overlay ${portfolioOpen ? 'open' : ''}`} onClick={() => setPortfolioOpen(false)} />
      <div className={`portfolio-sidebar ${portfolioOpen ? 'open' : ''}`}>
        <div className="portfolio-header">
          <h2>📈 My Portfolio</h2>
          <button className="portfolio-close" onClick={() => setPortfolioOpen(false)}>×</button>
        </div>
        {investments.length > 0 && (
          <div className="portfolio-summary">
            <div className="portfolio-total">
              <div className="portfolio-total-label">Total Portfolio Value</div>
              <div className="portfolio-total-value">${totalCurrentValue.toLocaleString()}</div>
              <div className="portfolio-total-return">
                +{totalReturn}% (${(totalCurrentValue - totalInvested).toFixed(2)})
              </div>
            </div>
          </div>
        )}
        <div className="portfolio-items">
          {investments.length === 0 ? (
            <div className="portfolio-empty">
              <div className="portfolio-empty-icon">📊</div>
              <p>No investments yet</p>
              <p style={{fontSize: '0.85rem', marginTop: '0.5rem'}}>Invest in agents to start building your portfolio</p>
            </div>
          ) : (
            investments.map(inv => {
              const agent = agents.find(a => a.id === inv.agentId) || {}
              const returnPercent = ((inv.currentValue - inv.amount) / inv.amount * 100).toFixed(1)
              return (
                <div key={inv.agentId} className="portfolio-item">
                  <img src={agent.image} alt={agent.name} />
                  <div className="portfolio-item-info">
                    <div className="portfolio-item-name">{agent.name}</div>
                    <div className="portfolio-item-invested">Invested: ${inv.amount.toLocaleString()}</div>
                  </div>
                  <div className="portfolio-item-return">
                    <div className="portfolio-item-value">${inv.currentValue.toLocaleString()}</div>
                    <div className="portfolio-item-percent">+{returnPercent}%</div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* Cart Overlay */}
      <div className={`cart-overlay ${cartOpen ? 'open' : ''}`} onClick={() => setCartOpen(false)} />

      {/* Cart Sidebar */}
      <div className={`cart-sidebar ${cartOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <h2>Your Cart ({cart.length})</h2>
          <button className="cart-close" onClick={() => setCartOpen(false)}>×</button>
        </div>
        <div className="cart-items">
          {cart.length === 0 ? (
            <div className="cart-empty">
              <div className="cart-empty-icon">🛒</div>
              <p>Your cart is empty</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="cart-item">
                <img src={item.image} alt={item.name} />
                <div className="cart-item-info">
                  <div className="cart-item-name">{item.name}</div>
                  <div className="cart-item-price">${item.price}/month</div>
                </div>
                <button className="cart-item-remove" onClick={() => removeFromCart(item.id)}>×</button>
              </div>
            ))
          )}
        </div>
        <div className="cart-footer">
          <div className="cart-total">
            <span>Total</span>
            <span>${cartTotal}/month</span>
          </div>
          <button className="checkout-btn" onClick={checkout} disabled={cart.length === 0}>
            Checkout
          </button>
        </div>
      </div>

      {/* Success Modal */}
      {checkoutSuccess && (
        <div className="modal-overlay" onClick={() => setCheckoutSuccess(false)}>
          <div className="modal success-modal" onClick={e => e.stopPropagation()}>
            <div className="success-icon">🎉</div>
            <h2>Order Confirmed!</h2>
            <p>Thank you for your purchase. Your agents are now active and ready to use.</p>
            <button className="add-to-cart-btn" onClick={() => setCheckoutSuccess(false)}>
              Continue Shopping
            </button>
          </div>
        </div>
      )}

      {/* Investment Success Modal */}
      {investSuccess && (
        <div className="modal-overlay" onClick={() => setInvestSuccess(false)}>
          <div className="modal success-modal" onClick={e => e.stopPropagation()}>
            <div className="success-icon">💰</div>
            <h2>Investment Successful!</h2>
            <p>Your investment has been confirmed. Track your portfolio performance in the Portfolio section.</p>
            <button className="add-to-cart-btn" onClick={() => setInvestSuccess(false)}>
              Continue Exploring
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
