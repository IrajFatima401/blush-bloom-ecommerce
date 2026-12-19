import React, { useState } from 'react';
import { Star, Send } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';

export function ReviewsSection() {
  const { state, actions } = useStore();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setIsPosting(true);

    try {
      await actions.addReview({
        name: name.trim(),
        rating,
        comment: comment.trim(),
      });
      setName('');
      setComment('');
      setRating(5);
      showToast('Review persisted to PostgreSQL reviews table!');
    } catch (err) {
      setFormError(err.message);
      showToast(err.message);
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <section
      id="journal"
      className="atelier-section"
      style={{ borderTop: '1px solid var(--border-hairline)' }}
    >
      <div className="container">
        <div className="section-head">
          <div>
            <div className="section-kicker">PostgreSQL Collector Impressions</div>
            <h2 className="section-title">Notes from the Community</h2>
          </div>
          <p className="section-subtitle">
            Loaded from <code>GET /api/reviews</code> and validated through NestJS
            <code>ValidationPipe</code> + <code>CreateReviewDto</code> before saving to PostgreSQL.
          </p>
        </div>

        <div className="reviews-layout">
          <div className="review-cards-stack">
            {state.reviews.slice(0, 6).map((rev) => (
              <article key={rev.id} className="review-card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <div className="review-stars" aria-label={`${rev.rating} stars`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        size={14}
                        fill={n <= rev.rating ? 'currentColor' : 'none'}
                      />
                    ))}
                  </div>
                  <span className="review-product-tag mono">
                    Review #{rev.id}
                  </span>
                </div>

                <p className="review-quote">&ldquo;{rev.comment}&rdquo;</p>

                <div className="review-author">
                  <div>
                    <strong>{rev.name}</strong>
                    <span>Verified Collector</span>
                  </div>
                  <span className="mono">
                    {rev.createdAt
                      ? new Date(rev.createdAt).toLocaleDateString()
                      : 'Recent'}
                  </span>
                </div>
              </article>
            ))}
          </div>

          <form className="review-composer" onSubmit={handleSubmit} noValidate>
            <h3>Leave a Collector Note</h3>
            <p>Persisted via POST /api/reviews with server DTO validation.</p>

            {formError && (
              <div className="error-banner" role="alert">
                {formError}
              </div>
            )}

            <div className="form-field">
              <label htmlFor="rev-name">
                <span>Your Name</span>
                <span className="mono">{name.length}/40</span>
              </label>
              <input
                id="rev-name"
                type="text"
                maxLength={40}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Zara Siddiqui"
              />
            </div>

            <div className="form-field">
              <label>
                <span>Rating</span>
                <span className="mono">{hoverRating || rating} / 5 Stars</span>
              </label>
              <div className="star-picker">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = star <= (hoverRating || rating);
                  return (
                    <button
                      key={star}
                      type="button"
                      className={`star-btn ${active ? 'filled' : ''}`}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                    >
                      <Star
                        size={14}
                        fill={active ? 'currentColor' : 'none'}
                      />
                      <span>{star}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="rev-comment">
                <span>Your Impression</span>
                <span className="mono">{comment.length}/300</span>
              </label>
              <textarea
                id="rev-comment"
                rows={3}
                maxLength={300}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Describe texture, scent throw, or craftsmanship..."
              />
            </div>

            <button
              type="submit"
              className="btn-primary"
              style={{ width: '100%' }}
              disabled={isPosting}
            >
              <Send size={15} />
              <span>{isPosting ? 'Saving to PostgreSQL...' : 'Publish Note'}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
