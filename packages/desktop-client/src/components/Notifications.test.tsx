import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { createTestAppStore, TestProviders } from '#mocks';
import {
  addNotification,
  setNotificationInset,
} from '#notifications/notificationsSlice';

import { Notifications } from './Notifications';

describe('Notifications', () => {
  it('renders markdown links inside a message', () => {
    const store = createTestAppStore();
    store.dispatch(
      addNotification({
        notification: {
          id: 'test-links',
          message:
            'See [the docs](https://example.com) or [undo](#undo). [not a link] (x) [[y',
        },
      }),
    );

    const { container, getByText } = render(
      <TestProviders store={store}>
        <Notifications />
      </TestProviders>,
    );

    expect(getByText('the docs')).toHaveAttribute(
      'href',
      'https://example.com',
    );
    expect(getByText('undo')).toBeInTheDocument();
    expect(container).toHaveTextContent(
      'See the docs or undo. [not a link] (x) [[y',
    );
  });

  it('includes safe-area-inset-bottom in the default bottom offset', () => {
    const store = createTestAppStore();
    store.dispatch(
      addNotification({
        notification: { id: 'test-1', message: 'Saved' },
      }),
    );

    const { container } = render(
      <TestProviders store={store}>
        <Notifications />
      </TestProviders>,
    );

    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper).toHaveStyle({
      bottom: 'calc(20px + env(safe-area-inset-bottom))',
    });
  });

  it('does not add the safe area on top of a custom bottom inset', () => {
    const store = createTestAppStore();
    store.dispatch(setNotificationInset({ inset: { bottom: 100 } }));
    store.dispatch(
      addNotification({
        notification: { id: 'test-2', message: 'Budget updated' },
      }),
    );

    const { container } = render(
      <TestProviders store={store}>
        <Notifications />
      </TestProviders>,
    );

    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper).toHaveStyle({
      bottom: 'max(100px, calc(20px + env(safe-area-inset-bottom)))',
    });
  });
});
