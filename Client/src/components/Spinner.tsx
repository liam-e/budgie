const Spinner = ({ className }: { className: string }) => (
  <span
    role="status"
    aria-label="Loading"
    className={`inline-block animate-spin rounded-full border-3 border-r-transparent ${className}`}
  />
);

export default Spinner;
