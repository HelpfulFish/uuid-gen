with (import <nixpkgs> {});
mkShell {
  buildInputs = [
    nodejs_24
  ];
}
