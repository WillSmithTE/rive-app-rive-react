import { ViewModelInstance } from '@rive-app/canvas';
import { resolveViewModelInstancePath } from '../src/hooks/viewModelInstancePropertyPath';

jest.mock('@rive-app/canvas', () => ({}));

/**
 * Builds a fake ViewModelInstance tree. Each node exposes a `viewModel(name)`
 * method that resolves direct children by name, mirroring the runtime's
 * behaviour but without splitting names on "/".
 */
function makeInstance(
  children: Record<string, ViewModelInstance> = {}
): ViewModelInstance {
  return {
    viewModel: (name: string) => children[name] ?? null,
  } as unknown as ViewModelInstance;
}

describe('resolveViewModelInstancePath', () => {
  it('returns the root instance and leaf for a non-nested path', () => {
    const root = makeInstance();
    const result = resolveViewModelInstancePath(root, 'baz');

    expect(result).toEqual({ instance: root, leaf: 'baz' });
  });

  it('traverses a simple nested path', () => {
    const child = makeInstance();
    const root = makeInstance({ nested: child });

    const result = resolveViewModelInstancePath(root, 'nested/baz');

    expect(result).toEqual({ instance: child, leaf: 'baz' });
  });

  it('resolves a nested view model whose name contains a slash', () => {
    const child = makeInstance();
    const root = makeInstance({ 'foo/bar': child });

    const result = resolveViewModelInstancePath(root, 'foo/bar/baz');

    expect(result).toEqual({ instance: child, leaf: 'baz' });
  });

  it('resolves multiple nested levels including slashed names', () => {
    const grandChild = makeInstance();
    const child = makeInstance({ 'a/b': grandChild });
    const root = makeInstance({ foo: child });

    const result = resolveViewModelInstancePath(root, 'foo/a/b/baz');

    expect(result).toEqual({ instance: grandChild, leaf: 'baz' });
  });

  it('returns null when a path segment cannot be resolved', () => {
    const root = makeInstance();

    const result = resolveViewModelInstancePath(root, 'missing/baz');

    expect(result).toBeNull();
  });
});
