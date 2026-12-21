import { render, screen } from '@testing-library/react';

import { ErrorAlert } from './alerts';

it('shows the latest message and applies style changes', () => {
  const iconStyle = { marginRight: 10 };
  const style = { marginTop: 20 };
  const { rerender } = render(<ErrorAlert>First error</ErrorAlert>);
  expect(screen.getByText('First error')).toBeInTheDocument();

  rerender(<ErrorAlert>Second error</ErrorAlert>);
  expect(screen.getByText('Second error')).toBeInTheDocument();
  expect(screen.queryByText('First error')).not.toBeInTheDocument();

  rerender(<ErrorAlert iconStyle={iconStyle}>Second error</ErrorAlert>);
  const alert = screen.getByText('Second error').parentElement;
  expect(alert?.firstElementChild).toHaveStyle({ marginRight: '10px' });

  rerender(
    <ErrorAlert iconStyle={iconStyle} style={style}>
      Second error
    </ErrorAlert>,
  );
  expect(alert).toHaveStyle({ marginTop: '20px' });

  // Unchanged props must keep showing the same alert
  rerender(
    <ErrorAlert iconStyle={iconStyle} style={style}>
      Second error
    </ErrorAlert>,
  );
  expect(alert).toHaveStyle({ marginTop: '20px' });
});
