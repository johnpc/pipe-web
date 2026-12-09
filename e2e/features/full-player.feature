@full-player
Feature: Full player
  The expanded player has artwork, scrubber, transport, speed, audio/video and
  the queue; audio and video modes switch in place.

  Scenario: Expanding the mini player shows the full controls
    Given a video is playing
    When I open the player
    Then the full player is open
    And the now playing title is "Guess What Age Punched You"
    And I see "Queue"

  Scenario: Switching between video and audio keeps playing from the same place
    Given a video is playing
    And playback passes 2 seconds
    Then the video surface is in "video" mode
    And the video is rendering frames
    When I open the player
    And I click "Audio"
    Then the video surface is in "audio" mode
    And the player phase becomes "playing"
    And playback passes 2 seconds
    When I click "Video"
    Then the video surface is in "video" mode
    And the player phase becomes "playing"

  Scenario: Changing speed and sleep timer
    Given a video is playing
    When I open the player
    And I choose "Speed 1.5×" in "Playback speed"
    And I choose "Sleep: End of episode" in "Sleep timer"
    Then the "Sleep timer" selection is "-1"
    And the "Playback speed" selection is "1.5"

  Scenario: Separate video-only and audio tracks play together as a picture
    Given pipe is set up with the fixture instance
    When I open "/watch?v=composed-tracks"
    Then the video starts playing
    And the video surface is in "video" mode
    And the video is rendering frames
    And playback passes 2 seconds
    And the player reports no error

  Scenario: Video mode can go full screen and back
    Given a video is playing
    Then the video surface is in "video" mode
    When I click "Full screen"
    Then the player is full screen
    When I click "Exit full screen"
    Then the player is not full screen
