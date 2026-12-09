@transcript
Feature: Transcript
  The player's Transcript tab lists the video's caption track as tappable
  lines that follow the playhead; the detail page has the same behind "Show".

  Scenario: The Transcript tab lists the lines and tapping one seeks there
    Given a video is playing
    When I open the player
    And I click the tab "Transcript"
    Then the player tab panel shows "Welcome to the pipe demo clip."
    And the player tab panel shows "Tap a line to jump & the player follows along."
    When I click "The sponsor segment was five to nine." in the player tab panel
    Then playback is at or past 9 seconds
    When I click "That is the end of the transcript." in the player tab panel
    Then playback is at or past 22 seconds
    And the player phase becomes "playing"

  Scenario: Finding a line narrows the transcript to the matching lines
    Given a video is playing
    When I open the player
    And I click the tab "Transcript"
    And I type "end" into "Find in transcript"
    Then the player tab panel shows "That is the end of the transcript."
    And the player tab panel does not show "Welcome to the pipe demo clip."

  Scenario: Copying the transcript confirms with a toast
    Given the browser allows clipboard writes
    And a video is playing
    When I open the player
    And I toggle play/pause
    And I click the tab "Transcript"
    And I click "Copy transcript"
    Then a skip toast says "Transcript copied"

  Scenario: The detail page shows the transcript behind Show
    Given pipe is set up with the fixture instance
    When I open "/watch?v=gar4U3n-ILY"
    And I click "Show" in the "Transcript" section
    Then I see "Welcome to the pipe demo clip."

  Scenario: A video without captions says so
    Given pipe is set up with the fixture instance
    When I open "/watch?v=nocaptions-1"
    And I click "Show" in the "Transcript" section
    Then I see "No transcript available from this instance"

  @phone
  Scenario: The transcript is reachable from the phone sheet
    Given a video is playing
    When I open the player
    And I click the tab "Transcript"
    Then the player tab panel shows "Welcome to the pipe demo clip."
