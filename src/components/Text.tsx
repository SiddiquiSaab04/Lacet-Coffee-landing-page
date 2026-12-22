import { Fragment } from 'react'

/** Text split into characters for staggering. Screen readers get the whole string. */
export const Chars = ({ children, className = '' }: { children: string; className?: string }) => (
  <span className={`chars ${className}`}>
    <span className="sr-only">{children}</span>
    <span aria-hidden>
      {children.split(' ').map((word, w, words) => (
        <Fragment key={w}>
          <span className="word">
            {[...word].map((char, i) => (
              <span className="char" key={i}>{char}</span>
            ))}
          </span>
          {w < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </span>
  </span>
)

export const Words = ({ children }: { children: string }) => (
  <>
    <span className="sr-only">{children}</span>
    <span aria-hidden>
      {children.split(' ').map((word, i) => (
        <Fragment key={i}>
          <span className="word">{word}</span>{' '}
        </Fragment>
      ))}
    </span>
  </>
)
