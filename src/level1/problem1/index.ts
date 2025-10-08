export type Value = string | number | boolean | null | undefined |
  Date | Buffer | Map<unknown, unknown> | Set<unknown> |
  Array<Value> | { [key: string]: Value };

const isBuffer = (val: any): val is Buffer =>
  typeof Buffer !== 'undefined' && Buffer.isBuffer(val);

/**
 * Transforms JavaScript scalars and objects into JSON
 * compatible objects.
 */
export function serialize(value: Value): unknown {
  if (
    value === null ||
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return value;
  }
  if (typeof value === 'undefined') {
    return undefined;
  }
  if (value instanceof Date) {
    return { __t: 'Date', __v: value.getTime() };
  }
  if (isBuffer(value)) {
    return { __t: 'Buffer', __v: Array.from(value.values()) };
  }
  if (value instanceof Set) {
  return { __t: 'Set', __v: Array.from(value.values()).map(v => serialize(v as Value)) };
  }
  if (value instanceof Map) {
    return {
      __t: 'Map',
      __v: Array.from(value.entries()).map(([k, v]) => [k, serialize(v as Value)]),
    };
  }
  if (Array.isArray(value)) {
    return (value as Value[]).map(serialize);
  }
  if (typeof value === 'object') {
    const obj: any = {};
    for (const key in value) {
      obj[key] = serialize((value as { [key: string]: Value })[key]);
    }
    return obj;
  }
  return value;
}

/**
 * Transforms JSON compatible scalars and objects into JavaScript
 * scalar and objects.
 */
export function deserialize<T = unknown>(value: unknown): T {
  if (
    value === null ||
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return value as T;
  }
  if (typeof value === 'undefined') {
    return undefined as T;
  }
  if (typeof value === 'object') {
    if ((value as any).__t === 'Date') {
      return new Date((value as any).__v) as T;
    }
    if ((value as any).__t === 'Buffer') {
      return Buffer.from((value as any).__v) as T;
    }
    if ((value as any).__t === 'Set') {
      return new Set(((value as any).__v as Value[]).map(deserialize)) as T;
    }
    if ((value as any).__t === 'Map') {
      return new Map(
        ((value as any).__v as [any, Value][]).map(([k, v]) => [k, deserialize(v)])
      ) as T;
    }
    if (Array.isArray(value)) {
      return (value as Value[]).map(deserialize) as T;
    }
    const obj: any = {};
    for (const key in value) {
      obj[key] = deserialize((value as { [key: string]: Value })[key]);
    }
    return obj as T;
  }
  return value as T;
}
