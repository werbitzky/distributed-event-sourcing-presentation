{
  description = "Distributed Event Sourcing Presentation (Slidev)";

  inputs = {
    nixpkgs.url = "github:nixos/nixpkgs?ref=nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs =
    {
      nixpkgs,
      flake-utils,
      ...
    }:
    flake-utils.lib.eachDefaultSystem (
      system:
      let
        pkgs = import nixpkgs {
          inherit system;
        };
      in
      {
        devShells.default = pkgs.mkShell {
          buildInputs = with pkgs; [
            nodejs_22
            nil
            nixd
          ];

          shellHook = ''
            if [ ! -d node_modules ]; then
              echo "Installing npm dependencies..."
              npm install
            fi
          '';
        };
      }
    );
}
