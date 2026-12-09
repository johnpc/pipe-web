@watch-page
Feature: The watch page plays large
  Opening a video's page starts it in video mode in a player as wide as the page
  (YouTube's theater proportions); the Now Playing column keeps the queue and tabs.

  Scenario: Opening a watch link plays the video large with the picture on the page
    Given pipe is set up with the fixture instance
    When I open "/watch?v=gar4U3n-ILY"
    Then the video starts playing
    And the stage hosts the picture
    And the video surface is in "video" mode
    And the video is rendering frames
    And there is exactly one video surface
    And the now playing title is "Guess What Age Punched You"

  Scenario: A start time in the link is honoured
    Given pipe is set up with the fixture instance
    When I open "/watch?v=gar4U3n-ILY&t=10s"
    Then the video starts playing
    And playback is at or past 10 seconds

  Scenario: A playlist link queues the playlist around the video
    Given pipe is set up with the fixture instance
    When I open "/watch?v=6Zy5VLcEbZc&list=PLfixture"
    Then the video starts playing
    And the queue has 3 items
    And the player title is "I Stranded 100 People In The Wilderness For $250,000"

  Scenario: Opening the page of the video already playing as audio switches to its picture
    Given pipe is set up with the fixture instance
    And I follow the fixture channel
    When I play the first row
    Then the player phase becomes "playing"
    And the video surface is in "audio" mode
    When I click the tab "Info"
    And I click the link "Open details page"
    Then the stage hosts the picture
    And the video surface is in "video" mode
    And the player phase becomes "playing"

  Scenario: Opening another video's page plays that video instead
    Given a video is playing
    When I open "/watch?v=6Zy5VLcEbZc"
    Then the video starts playing
    And the player title is "I Stranded 100 People In The Wilderness For $250,000"

  @phone
  Scenario: The phone watch page plays large too, with the mini bar below
    Given pipe is set up with the fixture instance
    When I open "/watch?v=gar4U3n-ILY"
    Then the video starts playing
    And the stage hosts the picture
    And the video is rendering frames
    And the mini player shows "Guess What Age Punched You"
