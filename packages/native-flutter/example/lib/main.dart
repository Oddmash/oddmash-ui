import 'package:flutter/material.dart';
import 'package:oddmash_ui/oddmash_ui.dart';

void main() => runApp(const Gallery());

class Gallery extends StatefulWidget {
  const Gallery({super.key});

  @override
  State<Gallery> createState() => _GalleryState();
}

class _GalleryState extends State<Gallery> {
  int _selected = 0;
  int _presses = 0;
  ThemeMode _mode = ThemeMode.system;

  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'Oddmash UI',
    theme: OddmashTheme.light,
    darkTheme: OddmashTheme.dark,
    themeMode: _mode,
    home: Scaffold(
      appBar: AppBar(title: const Text('Oddmash UI')),
      body: ListView(
        padding: const EdgeInsets.all(OddmashTheme.cardPadding),
        children: [
          if (_selected == 0)
            OddmashCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Button presses: $_presses'),
                  const SizedBox(height: OddmashTheme.spacing),
                  OddmashButton(
                    onPressed: () => setState(() => _presses++),
                    child: const Text('Press'),
                  ),
                  const OddmashButton(onPressed: null, child: Text('Disabled')),
                ],
              ),
            )
          else
            SwitchListTile(
              title: const Text('Always use dark appearance'),
              value: _mode == ThemeMode.dark,
              onChanged: (value) => setState(
                () => _mode = value ? ThemeMode.dark : ThemeMode.system,
              ),
            ),
        ],
      ),
      bottomNavigationBar: OddmashNavigation(
        selectedIndex: _selected,
        onDestinationSelected: (index) => setState(() => _selected = index),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.grid_view), label: 'Gallery'),
          NavigationDestination(icon: Icon(Icons.info_outline), label: 'About'),
        ],
      ),
    ),
  );
}
