import { ViewModelInstance } from '@rive-app/canvas';

/**
 * Resolves a (potentially nested) property path against a root ViewModelInstance,
 * returning the ViewModelInstance that directly owns the leaf property along with
 * the leaf property name.
 *
 * The Rive runtime treats "/" as a path separator when traversing nested view
 * models. This breaks down when a nested view model is itself named with a "/"
 * (e.g. "foo/bar"), because a call such as `vm.string("foo/bar/baz")` is
 * interpreted as foo -> bar -> baz rather than "foo/bar" -> baz.
 *
 * To support slashes in view model names we walk the path one segment at a time.
 * When a single segment does not resolve to a nested view model we greedily
 * rejoin it with following segments until a match is found, allowing names that
 * contain "/" to be traversed correctly.
 *
 * @param root - The ViewModelInstance the path is relative to
 * @param path - The full property path (e.g. "foo/bar/baz")
 * @returns The owning instance and leaf name, or null if the path cannot be resolved
 */
export function resolveViewModelInstancePath(
    root: ViewModelInstance,
    path: string
): { instance: ViewModelInstance; leaf: string } | null {
    if (!path.includes('/')) {
        return { instance: root, leaf: path };
    }

    const segments = path.split('/');
    let current: ViewModelInstance = root;
    let index = 0;

    // Traverse every segment except the leaf, which is the final property name.
    while (index < segments.length - 1) {
        let next: ViewModelInstance | null = null;
        let consumed = index;

        // Greedily merge segments to tolerate "/" characters inside names.
        for (let end = index; end < segments.length - 1; end++) {
            const candidateName = segments.slice(index, end + 1).join('/');
            const candidate = current.viewModel(candidateName);
            if (candidate) {
                next = candidate;
                consumed = end;
                break;
            }
        }

        if (!next) {
            return null;
        }

        current = next;
        index = consumed + 1;
    }

    return { instance: current, leaf: segments[segments.length - 1] };
}
