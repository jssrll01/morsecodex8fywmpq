import { memo } from 'react';

function Button({ variant = 'primary', size = 'md', icon: Icon, iconRight: IconRight, block = false, loading = false, children, className = '', ...rest }) {
  return (
    <button
      type="button"
      {...rest}
      disabled={rest.disabled || loading}
      className={'btn btn-' + variant + ' btn-' + size + (block ? ' btn-block' : '') + (loading ? ' is-loading' : '') + (className ? ' ' + className : '')}
    >
      {loading ? (
        <span className="btn-dots" aria-hidden="true"><i /><i /><i /></span>
      ) : (
        Icon && <Icon size={18} strokeWidth={2.2} aria-hidden="true" />
      )}
      {children && <span>{children}</span>}
      {!loading && IconRight && <IconRight size={18} strokeWidth={2.2} aria-hidden="true" />}
    </button>
  );
}

export default memo(Button);
