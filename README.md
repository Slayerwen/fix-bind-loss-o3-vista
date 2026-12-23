# bind-memory

A wtfos package for rooted DJI FPV Goggles V2 that restores your binding after switching modes.

> **Status: experimental, not yet tested on real goggles.** The script has only been run against
> simulated goggles. It was written with help from an AI assistant (Claude). Use it at your own risk.

| Switching | Expected result |
|---|---|
| O3 -> Vista/Air Unit | Binding is restored automatically at boot |
| Between several Vistas/Air Units | Should work without rebinding, they share the goggles' ID |
| Vista/Air Unit -> O3 | **Still needs the bind button.** An experimental restore is included, off by default |

The Vista/Air Unit restore uses the method from fpv.wtf's official `tweak-fix-bind-loss`
(https://github.com/fpv-wtf/wtfos-tweaks). If that is all you need, use the official package.
This one adds named profiles, the O3 experiment and a tool for comparing goggle state.

## Install

You need Goggles V2 that are rooted and have wtfos installed.

1. Connect the goggles at https://fpv.wtf and open the CLI tab.
2. Paste the entire contents of `install-paste.txt`. It checks the package before installing.
   It also removes `tweak-fix-bind-loss`, because the two packages do the same job.
3. Run `bind-memory status`.

Uninstall with `opkg remove bind-memory`. If the goggles do not boot normally, hold the bind button
while powering on until you hear three short beeps. That skips wtfos for that boot.

## O3 experiment

The wtfos developer already tried restoring the O3 pairing ID: the link came up, but the picture
stayed black (https://github.com/fpv-wtf/wtfos-tweaks/issues/4). Some other state is missing.

    bind-memory save o3-quad1      # while the O3 is connected and showing video
    bind-memory use o3-quad1       # try to restore it
    bind-memory auto o3-quad1      # restore it at every boot in O3 mode
    bind-memory auto off

With `auto` on, a new O3 binding is overwritten at the next boot until you save the profile again.

## Help find the missing O3 state

Run this in O3 mode, after switching from a Vista:

    bind-memory snapshot before    # before binding
    bind-memory snapshot after     # once video is back
    bind-memory diff before after

Snapshots contain pairing IDs and system properties. Read them through before posting them publicly.

## Known issue

msp-osd may stop working after the automatic restore
(https://github.com/fpv-wtf/wtfos-tweaks/issues/3). Power cycle the goggles if that happens.

## Build

`node build.mjs` creates the `.ipk` and `install-paste.txt`.

## License

MIT, see `LICENSE`. The restore method comes from wtfos-tweaks, copyright fpv.wtf.
