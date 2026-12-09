import { getReactVersion } from "../../src/utils/innerSliderUtils";

describe("getReactVersion", () => {
  it("reads the major, minor and patch components", () => {
    expect(getReactVersion("18.3.1")).toEqual({
      major: 18,
      minor: 3,
      patch: 1
    });
  });
  it("accepts a prerelease suffix", () => {
    expect(getReactVersion("19.0.0-rc.1")).toEqual({
      major: 19,
      minor: 0,
      patch: 0
    });
  });
  it("returns null when the version can't be parsed", () => {
    expect(getReactVersion("19foo")).toBeNull();
    expect(getReactVersion("19")).toBeNull();
    expect(getReactVersion("19.0")).toBeNull();
    expect(getReactVersion("garbage")).toBeNull();
    expect(getReactVersion("")).toBeNull();
    expect(getReactVersion(undefined)).toBeNull();
  });
});
