# Fix bind loss for O3 and DJI Air Unit/Vista

A wtfos package for rooted DJI FPV Goggles V2 that keeps your bindings when you switch between
O3 mode and Air Unit/Vista mode.

> **Status: experimental, but working on one real pair of goggles.** Tested with one Vista and one O3:
> O3 -> Vista -> O3 gave video both ways without pressing bind. Other firmware versions and air units
> are untested. It was written with help from an AI assistant (Claude). Use it at your own risk.

| Switching | Expected result |
|---|---|
| O3 -> Vista/Air Unit | Binding is restored automatically at boot |
| Vista/Air Unit -> O3 | Binding is restored automatically at boot, once it has been saved |
| Between several Vistas/Air Units | Should work without rebinding, they share the goggles' ID |

## Install

You need Goggles V2 that are rooted and have wtfos installed.

1. Connect the goggles at https://fpv.wtf and open the CLI tab.
2. Paste the entire contents of `install-paste.txt`. It checks the package before installing.
   It also removes `tweak-fix-bind-loss`, because this package does the same job for the Vista.
3. In O3 mode, bind the O3 once and check that you have video.
4. Power cycle the goggles in O3 mode, or run `fix-bind-loss save`. That saves the O3 binding.
5. Run `fix-bind-loss status`. It should say `saved O3:  yes, active now`.

Uninstall with `opkg remove fix-bind-loss-o3-vista`. If the goggles do not boot normally, hold the bind button
while powering on until you hear three short beeps. That skips wtfos for that boot.

## How the O3 restore works

Restoring only the pairing IDs gives a link but a black picture
(https://github.com/fpv-wtf/wtfos-tweaks/issues/4). On the goggles tested here, a mode switch also
replaced a 20 byte value at `0x0B52A030`, with a second copy at `0x0B52A09C`. The O3 still had the old
one. Writing it back together with the IDs and restarting the modem brought the video back.
It behaves like an encryption key, but that is a guess.

At boot in O3 mode the script saves these values if a binding is active, and writes them back if the
binding has been lost.

    fix-bind-loss status
    fix-bind-loss save       # save the O3 binding now
    fix-bind-loss restore    # write it back now
    fix-bind-loss forget     # delete the saved O3 binding

The saved values are in `/opt/etc/fix-bind-loss/o3`. Do not post them publicly. The same goes for the
output of `fix-bind-loss snapshot NAME` and `fix-bind-loss diff NAME1 NAME2`, which are for troubleshooting.

## Known issues

The picture can take about a minute to appear after a mode switch.

msp-osd may stop working after the automatic restore
(https://github.com/fpv-wtf/wtfos-tweaks/issues/3). Power cycle the goggles if that happens.

## Build

`node build.mjs` creates the `.ipk` and `install-paste.txt`.

## License

MIT, see `LICENSE`. The Vista restore method comes from wtfos-tweaks, copyright fpv.wtf.
