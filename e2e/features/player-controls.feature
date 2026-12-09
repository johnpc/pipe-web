@player-controls
Feature: Controls on the picture
  Like YouTube, the picture carries its own controls: seek, play/pause, volume, the clock,
  captions, speed, picture-in-picture and full screen. They retire while playing and come
  back on hover or a tap. Captions follow the viewer's remembered language.

  Scenario: Pause and resume from the picture
    Given a video is playing
    When I move the pointer over the picture
    And I click the picture control "Pause"
    Then the player phase becomes "paused"
    When I click the picture control "Play"
    Then the player phase becomes "playing"

  Scenario: The controls retire while playing and return on hover
    Given a video is playing
    When I move the pointer away from the picture
    Then the picture controls are "hidden"
    When I move the pointer over the picture
    Then the picture controls are "shown"

  Scenario: Captions turn on from the picture, follow the clip and remember the language
    Given a video is playing
    When I move the pointer over the picture
    And I click the picture control "Captions"
    Then the caption line reads "Welcome to the pipe demo clip."
    And the picture's native caption track carries 5 lines, hidden
    When I choose "Spanish (auto-generated)" in the picture control "Caption language"
    Then the caption line reads "Subtítulos generados automáticamente."
    And the picture's native caption track carries 1 lines, hidden
    When I reload the page
    And I toggle play/pause
    Then the player phase becomes "playing"
    And the caption line reads "Subtítulos generados automáticamente."

  Scenario: Speed, mute and full screen from the picture
    Given a video is playing
    When I move the pointer over the picture
    And I choose "1.5×" in the picture control "Speed"
    Then the "Playback speed" selection is "1.5"
    When I click the picture control "Mute"
    Then the player is muted
    When I click the picture control "Full screen"
    Then the player is full screen
    When I click the picture control "Exit full screen"
    Then the player is not full screen

  Scenario: Keyboard: m mutes, c toggles captions, f goes full screen
    Given a video is playing
    When I press "m"
    Then the player is muted
    When I press "c"
    Then the caption line reads "Welcome to the pipe demo clip."
    When I press "f"
    Then the player is full screen

  @phone
  Scenario: A tap shows the controls, another hides them
    Given a video is playing
    Then the picture controls are "hidden"
    When I tap the picture
    Then the picture controls are "shown"
    When I tap the picture
    Then the picture controls are "hidden"
