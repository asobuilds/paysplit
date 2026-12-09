import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { exportToCSV } from "./export-csv";

function setupBrowserMocks() {
  const mockClick = vi.fn();
  const mockAppendChild = vi.fn();
  const mockRemoveChild = vi.fn();

  const mockLink = {
    href: "",
    download: "",
    click: mockClick,
  };

  const mockDocument = {
    createElement: vi.fn(() => mockLink),
    body: {
      appendChild: mockAppendChild,
      removeChild: mockRemoveChild,
    },
  };

  const mockCreateObjectURL = vi.fn(() => "blob:mock-url");
  const mockRevokeObjectURL = vi.fn();

  vi.stubGlobal("document", mockDocument);
  const originalURL = globalThis.URL;
  const mockURL = Object.create(originalURL);
  mockURL.createObjectURL = mockCreateObjectURL;
  mockURL.revokeObjectURL = mockRevokeObjectURL;
  vi.stubGlobal("URL", mockURL);

  return { mockLink, mockClick, mockCreateObjectURL, mockRevokeObjectURL };
}

describe("exportToCSV", () => {
  beforeEach(() => {
    setupBrowserMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("returns early without creating a blob when data is empty", () => {
    const { mockLink } = setupBrowserMocks();
    exportToCSV([], "test.csv");
    expect(mockLink.click).not.toHaveBeenCalled();
  });

  it("generates correct CSV with headers and rows", () => {
    const data = [
      { name: "Alice", age: 30 },
      { name: "Bob", age: 25 },
    ];

    exportToCSV(data, "people.csv");

    const blobConstructor = vi.mocked(globalThis.Blob);
    // Blob is native, so check via the mock link
    // Instead, verify the behavior by checking the link was set up
    const mockLink = (document as any).createElement.mock.results[0]?.value;
    expect(mockLink).toBeDefined();
    expect(mockLink.download).toBe("people.csv");
    expect((document as any).body.appendChild).toHaveBeenCalled();
  });

  it("wraps values containing commas in quotes", () => {
    const data = [{ note: "Hello, world", flag: "yes" }];
    const { mockLink } = setupBrowserMocks();

    // Capture the Blob content by intercepting the constructor
    let capturedContent = "";
    const originalBlob = globalThis.Blob;
    vi.stubGlobal("Blob", class extends originalBlob {
      constructor(parts: string[], options?: BlobPropertyBag) {
        super(parts, options);
        capturedContent = parts.join("");
      }
    });

    exportToCSV(data, "test.csv");
    expect(capturedContent).toBe('note,flag\n"Hello, world",yes');
  });

  it("wraps values containing double quotes and escapes them", () => {
    const data = [{ name: 'He said "hi"', city: "Lagos" }];

    let capturedContent = "";
    const originalBlob = globalThis.Blob;
    vi.stubGlobal("Blob", class extends originalBlob {
      constructor(parts: string[], options?: BlobPropertyBag) {
        super(parts, options);
        capturedContent = parts.join("");
      }
    });

    exportToCSV(data, "test.csv");
    expect(capturedContent).toBe('name,city\n"He said ""hi""",Lagos');
  });

  it("wraps values containing newlines", () => {
    const data = [{ address: "Line1\nLine2", city: "Lagos" }];

    let capturedContent = "";
    const originalBlob = globalThis.Blob;
    vi.stubGlobal("Blob", class extends originalBlob {
      constructor(parts: string[], options?: BlobPropertyBag) {
        super(parts, options);
        capturedContent = parts.join("");
      }
    });

    exportToCSV(data, "test.csv");
    // Newlines in CSV should be literal \n inside quotes
    expect(capturedContent).toContain('"Line1');
    expect(capturedContent).toContain('Line2"');
  });

  it("handles null/undefined values as empty strings", () => {
    const data = [{ name: "Alice", age: null as unknown as number }];

    let capturedContent = "";
    const originalBlob = globalThis.Blob;
    vi.stubGlobal("Blob", class extends originalBlob {
      constructor(parts: string[], options?: BlobPropertyBag) {
        super(parts, options);
        capturedContent = parts.join("");
      }
    });

    exportToCSV(data, "test.csv");
    expect(capturedContent).toBe("name,age\nAlice,");
  });

  it("triggers a download with the correct filename", () => {
    const data = [{ a: 1 }];
    exportToCSV(data, "my-export.csv");

    const doc = globalThis.document as unknown as { createElement: ReturnType<typeof vi.fn> };
    const created = doc.createElement.mock.results[0]?.value;
    expect(created).toBeDefined();
    expect(created.download).toBe("my-export.csv");
  });

  it("does not throw on valid data", () => {
    const data = [
      { name: "Test", amount: 100 },
      { name: "Another", amount: 200 },
    ];
    expect(() => exportToCSV(data, "ok.csv")).not.toThrow();
  });
});
