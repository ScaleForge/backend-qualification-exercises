import { Buffer } from 'buffer';
export class ObjectId {
  private data: Buffer;
  private static random = ObjectId.generateRandomBytes(4);
  private static counter = ObjectId.generateRandomCounter();

  constructor(type: number, timestamp: number) {
    this.data = Buffer.alloc(14);

    this.data.writeUInt8(type & 0xff, 0);

    let ts = timestamp;
    for (let i = 5; i >= 0; i--) {
      this.data[1 + i] = ts & 0xff;
      ts = Math.floor(ts / 256);
    }

    this.data.set(ObjectId.random, 7);
    
    const counter = ObjectId.counter = (ObjectId.counter + 1) & 0xffffff;
    this.data.writeUIntBE(counter, 11, 3);
  }

  static generate(type?: number): ObjectId {
    return new ObjectId(type ?? 0, Date.now());
  }
    
  toString(encoding?: 'hex' | 'base64'): string {
    return this.data.toString(encoding ?? 'hex');
  }

  private static generateRandomBytes(length: number): Buffer {
    return Buffer.from(Array.from({ length }, () => Math.floor(Math.random() * 256)));
  }

  private static generateRandomCounter(): number {
    return Math.floor(Math.random() * 0xffffff);
  }
}